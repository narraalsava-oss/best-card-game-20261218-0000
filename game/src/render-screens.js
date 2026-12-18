// Every non-duel screen: title with fanned hero cards, the 36-card collection,
// how-to-play, reward pick, lantern shop, and the victory / defeat panels
// (the same panels compose the split result screenshot).

import { S, addHit } from './game-state.js';
import { CARDS, SUITS, SUIT_KEYS, cardById, relicById } from './cards-catalog.js';
import { RIVALS } from './campaign-ladder.js';
import { deckSuitCounts, HEAL_PRICE, HEAL_AMOUNT, REMOVE_PRICE } from './shop-rewards.js';
import { drawCard, drawCardBack, drawPortrait, drawSuitIcon, roundRectPath, fitFont } from './render-cards.js';
import { drawPlate, drawButton, RELIC_GLYPHS } from './hud-panels.js';
import { drawCourtBackdrop, PLAYER_WHO } from './render-table.js';

export const RIVAL_SHORT = { pip: 'Pip', maren: 'Maren', bramble: 'Bramble', seralune: 'Seralune', sovereign: 'Sovereign' };

function bigTitle(ctx, text, cx, y, size) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${size}px Georgia, serif`;
  ctx.shadowColor = 'rgba(255,170,60,0.65)';
  ctx.shadowBlur = 26;
  ctx.lineWidth = size * 0.14;
  ctx.strokeStyle = '#2a0f3a';
  ctx.strokeText(text, cx, y);
  const grad = ctx.createLinearGradient(cx, y - size / 2, cx, y + size / 2);
  grad.addColorStop(0, '#fff6c8');
  grad.addColorStop(0.55, '#ffd76a');
  grad.addColorStop(1, '#e8891d');
  ctx.fillStyle = grad;
  ctx.fillText(text, cx, y);
  ctx.restore();
}

function countsStrip(ctx, cx, y) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 19px Verdana, sans-serif';
  const parts = ['36 CARDS', '4 SUITS', '12 RELICS', '5 RIVALS', '3 LANES'];
  const total = parts.reduce((sum, p) => sum + ctx.measureText(p).width + 68, -68);
  let x = cx - total / 2;
  parts.forEach((part, i) => {
    const w = ctx.measureText(part).width;
    if (i < 4) drawSuitIcon(ctx, SUIT_KEYS[i], x - 24, y, 22);
    ctx.fillStyle = '#fff7e0';
    ctx.fillText(part, x + w / 2, y);
    x += w + 68;
  });
  ctx.restore();
}

export function drawTitleScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  bigTitle(ctx, 'LANTERNFALL', 640, 92, 92);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'italic 700 27px Georgia, serif';
  ctx.fillText('— Duel of the Four Suits —', 640, 152);
  ctx.restore();
  countsStrip(ctx, 640, 192);

  // Fanned hero cards, one per suit.
  const heroes = ['ember-dragon', 'tide-queen', 'thorn-dryad', 'star-empress'];
  heroes.forEach((id, i) => {
    const cx = 196 + i * 172;
    const cy = 442 + Math.abs(i - 1.5) * 16;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i - 1.5) * 0.075);
    drawCard(ctx, cardById[id], -96, -134, 192, 268, { playable: i === 1 });
    ctx.restore();
  });
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e8ff';
  ctx.font = 'italic 600 17px Georgia, serif';
  ctx.fillText('Chain suits and rising costs. Read the rival intent. Counter it.', 472, 628);
  ctx.restore();

  // Menu.
  const profile = S.profile;
  drawPlate(ctx, 902, 238, 330, 392);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 16px Verdana, sans-serif';
  ctx.fillText('THE LANTERN COURT AWAITS', 1067, 268);
  ctx.restore();
  drawButton(ctx, 932, 292, 270, 66, '⚔  START DUEL', 'startCampaign', null, { primary: true, fontSize: 25 });
  drawButton(ctx, 932, 372, 270, 56, '🂡  COLLECTION · 36', 'collection', null, { fontSize: 20 });
  drawButton(ctx, 932, 442, 270, 56, '✦  HOW TO PLAY', 'howto', null, { fontSize: 20 });
  drawButton(ctx, 932, 512, 270, 56, S.muted ? '🔇  SOUND OFF' : '🔊  SOUND ON', 'mute', null, { fontSize: 20 });
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d8c8f0';
  ctx.font = '700 14.5px Verdana, sans-serif';
  ctx.fillText(`WINS ${profile.wins} · LOSSES ${profile.losses} · BEST CHAIN x${profile.bestChain}`, 1067, 600);
  ctx.restore();

  // Rival ladder strip.
  drawPlate(ctx, 66, 652, 812, 56);
  RIVALS.forEach((rival, i) => {
    const cx = 128 + i * 158;
    drawPortrait(ctx, rival, cx, 680, 23);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff7e0';
    ctx.font = '800 13.5px Georgia, serif';
    const short = RIVAL_SHORT[rival.id] || rival.name.split(' ')[0];
    ctx.fillText(short, cx + 30, 672);
    ctx.fillStyle = SUITS[rival.suit].soft;
    ctx.font = '900 11.5px Verdana, sans-serif';
    ctx.fillText(`${SUITS[rival.suit].name.toUpperCase()} · ${rival.hp} HP`, cx + 30, 690);
    ctx.restore();
    if (i < 4) {
      ctx.save();
      ctx.fillStyle = '#ffd76a';
      ctx.font = '900 18px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('›', cx + 96, 680);
      ctx.restore();
    }
  });
}

export function drawCollectionScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  bigTitle(ctx, 'THE COLLECTION', 520, 44, 46);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '900 16px Verdana, sans-serif';
  ctx.fillText('36 CARDS · 4 SUITS · EMBER BURNS · TIDE SOAKS · THORN REFLECTS · STAR EMPOWERS', 560, 82);
  ctx.restore();
  drawButton(ctx, 1096, 22, 160, 52, '◀ BACK', 'title', null, { fontSize: 19 });
  const owned = {};
  if (S.campaign) for (const id of S.campaign.deck) owned[id] = (owned[id] || 0) + 1;
  const ordered = SUIT_KEYS.flatMap((suit) => CARDS.filter((c) => c.suit === suit));
  ordered.forEach((card, i) => {
    const col = i % 9;
    const row = Math.floor(i / 9);
    const x = 62 + col * 130;
    const y = 102 + row * 154;
    drawCard(ctx, card, x, y, 118, 146, { dim: S.campaign && !owned[card.id] });
    if (owned[card.id]) {
      ctx.save();
      ctx.fillStyle = '#1d7a2e';
      ctx.beginPath(); ctx.arc(x + 108, y + 12, 15, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 14px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`x${owned[card.id]}`, x + 108, y + 13);
      ctx.restore();
    }
  });
}

export function drawHowToScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  bigTitle(ctx, 'HOW TO PLAY', 640, 58, 54);
  drawButton(ctx, 1096, 22, 160, 52, '◀ BACK', 'title', null, { fontSize: 19 });
  const panels = [
    ['1 · THE DUEL', ['You and the rival each hold a hand', 'of cards and 3 energy a turn.', 'Summon creatures into 3 lanes;', 'they strike the lane opposite,', 'or the rival if it stands empty.']],
    ['2 · THE CHAIN', ['Cards combine two ways: match the', 'previous suit, OR play a card costing', 'exactly 1 more. Each link multiplies', 'your damage this turn: x1.25, x1.5…', 'Sequence your hand, then strike.']],
    ['3 · READ & COUNTER', ['The rival telegraphs its next play', 'on the intent plate. Answer it:', 'gain Block, summon a Taunt, or', 'kill the threatened lane first.', 'Beat 5 rivals to take the court.']],
  ];
  panels.forEach(([heading, lines], i) => {
    const x = 56 + i * 404;
    drawPlate(ctx, x, 118, 380, 300);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd76a';
    ctx.font = '900 22px Verdana, sans-serif';
    ctx.fillText(heading, x + 190, 152);
    ctx.fillStyle = '#f6efff';
    ctx.font = '600 18px Georgia, serif';
    lines.forEach((line, j) => ctx.fillText(line, x + 190, 196 + j * 27));
    ctx.restore();
  });
  // Worked chain example with real cards.
  const example = ['ember-fox', 'ember-hound', 'star-knight'];
  example.forEach((id, i) => {
    const x = 330 + i * 230;
    drawCard(ctx, cardById[id], x, 442, 150, 210, { chainGlow: i > 0 });
    if (i < 2) {
      ctx.save();
      ctx.fillStyle = '#7dff8a';
      ctx.font = '900 30px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(i === 0 ? 'same suit →' : '+1 cost →', x + 190, 540);
      ctx.restore();
    }
  });
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'italic 700 19px Georgia, serif';
  ctx.fillText('Cinder Fox (1) → Ash Hound (2, Ember again) → Gilt Knight (3): CHAIN x3, damage x1.5!', 640, 688);
  ctx.restore();
}

export function drawRewardScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  bigTitle(ctx, 'CHOOSE 1 REWARD', 640, 66, 58);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('The court applauds. Add one card to your deck — it stays for every duel to come.', 640, 112);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px Verdana, sans-serif';
  ctx.fillText(`● ${S.campaign.gold} GOLD    ♛ ${S.campaign.crowns} CROWNS    DECK ${S.campaign.deck.length} CARDS`, 640, 146);
  ctx.restore();
  S.reward.choices.forEach((id, i) => {
    const x = 252 + i * 286;
    const hovered = S.hover && S.hover.action === 'rewardCard' && S.hover.data === i;
    ctx.save();
    ctx.translate(x + 105, 392 + (hovered ? -14 : 0));
    ctx.rotate((i - 1) * 0.03);
    drawCard(ctx, cardById[id], -105, -147, 210, 294, { playable: true });
    ctx.restore();
    addHit(x, 245, 210, 294, 'rewardCard', i);
    drawButton(ctx, x + 15, 556, 180, 52, 'TAKE THIS CARD', 'rewardCard', i, { primary: i === 1, fontSize: 17 });
  });
  drawButton(ctx, 490, 632, 300, 54, 'SKIP · +30 GOLD', 'rewardSkip', null, { fontSize: 19 });
}

export function drawShopScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  bigTitle(ctx, 'THE LANTERN SHOP', 640, 58, 54);
  const campaign = S.campaign;
  const shop = S.shop;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px Verdana, sans-serif';
  ctx.fillText(`● ${campaign.gold} GOLD    ♛ ${campaign.crowns} CROWNS    ♥ YOUR HP ${campaign.hp}    DECK ${campaign.deck.length}`, 640, 104);
  ctx.restore();

  // Relic offers.
  shop.relics.forEach((id, i) => {
    const relic = relicById[id];
    const x = 92 + i * 398;
    const bought = shop.bought.includes(id);
    drawPlate(ctx, x, 132, 300, 252, bought ? 'rgba(40,36,52,0.9)' : 'rgba(26,14,38,0.9)');
    ctx.save();
    ctx.textAlign = 'center';
    const glow = ctx.createRadialGradient(x + 150, 206, 4, x + 150, 206, 74);
    glow.addColorStop(0, bought ? 'rgba(160,160,180,0.35)' : 'rgba(255,220,140,0.85)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + 150, 206, 74, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bought ? '#8a8496' : '#ffe97a';
    ctx.font = '76px Verdana, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(RELIC_GLYPHS[relic.icon] || '✦', x + 150, 210);
    ctx.fillStyle = '#fff7e0';
    fitFont(ctx, relic.name, 240, 23, 800);
    ctx.fillText(relic.name, x + 150, 282);
    ctx.fillStyle = '#d8c8f0';
    ctx.font = 'italic 600 17px Georgia, serif';
    ctx.fillText(relic.text, x + 150, 310);
    ctx.restore();
    drawButton(ctx, x + 60, 330, 180, 44, bought ? 'OWNED ✓' : `BUY · ${relic.price} GOLD`, 'shopRelic', i, {
      primary: !bought, disabled: bought || campaign.gold < relic.price, fontSize: 17,
    });
  });

  // Services + deck composition + next rival.
  drawPlate(ctx, 66, 404, 560, 196);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 16px Verdana, sans-serif';
  ctx.fillText('COURT SERVICES', 92, 434);
  ctx.restore();
  drawButton(ctx, 92, 452, 240, 54, `♥ HEAL ${HEAL_AMOUNT} · ${HEAL_PRICE} GOLD`, 'shopHeal', null, {
    disabled: campaign.gold < HEAL_PRICE || shop.healed, fontSize: 16,
  });
  drawButton(ctx, 352, 452, 240, 54, `✂ THIN DECK · ${REMOVE_PRICE} GOLD`, 'shopRemove', null, {
    disabled: campaign.gold < REMOVE_PRICE || shop.removed || campaign.deck.length <= 12, fontSize: 16,
  });
  const counts = deckSuitCounts(campaign.deck);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e8ff';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.fillText('YOUR DECK BY SUIT', 346, 538);
  SUIT_KEYS.forEach((suit, i) => {
    const cx = 150 + i * 132;
    drawSuitIcon(ctx, suit, cx - 34, 570, 26);
    ctx.fillStyle = SUITS[suit].soft;
    ctx.font = '900 19px Verdana, sans-serif';
    ctx.fillText(`${SUITS[suit].name} ${counts[suit]}`, cx + 16, 571);
  });
  ctx.restore();

  const next = RIVALS[Math.min(campaign.rivalIndex, RIVALS.length - 1)];
  drawPlate(ctx, 650, 404, 564, 196);
  drawPortrait(ctx, next, 734, 502, 64);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.fillText('NEXT RIVAL', 820, 442);
  ctx.fillStyle = '#fff7e0';
  fitFont(ctx, next.name, 370, 27, 800);
  ctx.fillText(next.name, 820, 476);
  ctx.fillStyle = '#d8c8f0';
  ctx.font = 'italic 600 17px Georgia, serif';
  ctx.fillText(`“${next.taunt}”`, 820, 508);
  ctx.fillStyle = SUITS[next.suit].soft;
  ctx.font = '900 16px Verdana, sans-serif';
  ctx.fillText(`${SUITS[next.suit].name.toUpperCase()} SUIT · ${next.hp} HP · ${next.energy} ENERGY`, 820, 540);
  ctx.restore();

  drawRelicRow(ctx, 66, 618, campaign.relics);
  drawButton(ctx, 872, 622, 342, 68, `FACE ${(RIVAL_SHORT[next.id] || 'RIVAL').toUpperCase()} ▶`, 'shopDone', null, { primary: true, fontSize: 23 });
}

function drawRelicRow(ctx, x, y, ownedIds) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 14px Verdana, sans-serif';
  ctx.fillText(`YOUR RELICS · ${ownedIds.length}/12`, x, y + 4);
  ownedIds.slice(0, 12).forEach((id, i) => {
    const cx = x + 24 + i * 54;
    ctx.fillStyle = '#6b3fa0';
    roundRectPath(ctx, cx - 22, y + 16, 44, 44, 10);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffd76a';
    roundRectPath(ctx, cx - 22, y + 16, 44, 44, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffe97a';
    ctx.font = '24px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(RELIC_GLYPHS[relicById[id].icon] || '✦', cx, y + 39);
  });
  if (!ownedIds.length) {
    ctx.fillStyle = '#d8c8f0';
    ctx.font = 'italic 600 15px Georgia, serif';
    ctx.fillText('No relics yet — the shelf awaits its first treasure.', x, y + 40);
  }
  ctx.restore();
}

// Trophy with rays and crowns, for the victory flourish.
function drawTrophy(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + S.time * 0.15;
    ctx.strokeStyle = 'rgba(255,215,106,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 66, Math.sin(a) * 66);
    ctx.lineTo(Math.cos(a) * 92, Math.sin(a) * 92);
    ctx.stroke();
  }
  const gold = ctx.createLinearGradient(0, -70, 0, 80);
  gold.addColorStop(0, '#fff0b0');
  gold.addColorStop(0.55, '#ffd76a');
  gold.addColorStop(1, '#c47f16');
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-52, -62);
  ctx.lineTo(52, -62);
  ctx.quadraticCurveTo(50, 6, 16, 26);
  ctx.lineTo(16, 52);
  ctx.lineTo(38, 52);
  ctx.lineTo(38, 72);
  ctx.lineTo(-38, 72);
  ctx.lineTo(-38, 52);
  ctx.lineTo(-16, 52);
  ctx.lineTo(-16, 26);
  ctx.quadraticCurveTo(-50, 6, -52, -62);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#e8a91d';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 62, -34, 26, s > 0 ? -Math.PI * 0.55 : Math.PI * 0.45, s > 0 ? Math.PI * 0.55 : Math.PI * 1.55, s < 0);
    ctx.stroke();
  }
  drawSuitIcon(ctx, 'star', 0, -26, 44, '#8a4d05');
  ctx.fillStyle = '#7a4a12';
  ctx.fillRect(-46, 72, 92, 12);
  ctx.restore();
}

export function drawVictoryPanel(ctx, x, y, w, h, stats, rival, opts = {}) {
  drawPlate(ctx, x, y, w, h, 'rgba(30,20,52,0.94)');
  const cx = x + w / 2;
  bigTitle(ctx, 'VICTORY!', cx, y + 62, Math.min(72, w * 0.13));
  drawTrophy(ctx, cx - w * 0.27, y + h * 0.42, Math.min(1.45, h / 440));
  drawPortrait(ctx, PLAYER_WHO, cx + w * 0.27, y + h * 0.42, Math.min(88, h * 0.15));
  // Ribbon banner and the four suits beneath the flourish.
  ctx.save();
  ctx.fillStyle = '#b81f2d';
  ctx.beginPath();
  ctx.moveTo(cx - 190, y + h * 0.42 + 96);
  ctx.lineTo(cx - 232, y + h * 0.42 + 82);
  ctx.lineTo(cx - 222, y + h * 0.42 + 112);
  ctx.lineTo(cx - 232, y + h * 0.42 + 140);
  ctx.lineTo(cx - 190, y + h * 0.42 + 126);
  ctx.lineTo(cx + 190, y + h * 0.42 + 126);
  ctx.lineTo(cx + 232, y + h * 0.42 + 140);
  ctx.lineTo(cx + 222, y + h * 0.42 + 112);
  ctx.lineTo(cx + 232, y + h * 0.42 + 82);
  ctx.lineTo(cx + 190, y + h * 0.42 + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.font = '900 19px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♛ THE COURT APPLAUDS ♛', cx, y + h * 0.42 + 112);
  SUIT_KEYS.forEach((suit, i) => drawSuitIcon(ctx, suit, cx + (i - 1.5) * 52, y + h * 0.42 + 158, 30));
  ctx.restore();
  drawPlate(ctx, x + 36, y + h - 152, w - 72, 62, 'rgba(52,21,84,0.85)');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'italic 700 20px Georgia, serif';
  ctx.fillText(rival ? `${rival.name} bows to your lantern.` : 'The court is yours.', cx, y + 118);
  ctx.restore();
  const rows = [
    ['TURNS', stats.turns], ['DAMAGE DEALT', stats.damage],
    ['BEST CHAIN', `x${stats.bestChain}`], ['GOLD EARNED', `+${stats.goldEarned}`],
    ['CROWNS', `+${stats.crownsEarned}`],
  ];
  const rowW = Math.min(128, (w - 60) / rows.length);
  rows.forEach(([label, value], i) => {
    const rx = cx + (i - (rows.length - 1) / 2) * rowW;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px Verdana, sans-serif';
    ctx.fillText(String(value), rx, y + h - 124);
    ctx.fillStyle = '#d8c8f0';
    ctx.font = '900 12px Verdana, sans-serif';
    ctx.fillText(label, rx, y + h - 100);
    ctx.restore();
  });
  if (opts.button) {
    drawButton(ctx, cx - 170, y + h - 76, 340, 58, opts.button, opts.action || 'victoryContinue', null, { primary: true, fontSize: 23 });
  }
}

export function drawDefeatPanel(ctx, x, y, w, h, stats, rival, opts = {}) {
  drawPlate(ctx, x, y, w, h, 'rgba(44,16,30,0.94)');
  const cx = x + w / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.min(58, w * 0.14)}px Georgia, serif`;
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1c0812';
  ctx.strokeText('DEFEAT', cx, y + 56);
  const grad = ctx.createLinearGradient(cx, y + 24, cx, y + 88);
  grad.addColorStop(0, '#ffc4c4');
  grad.addColorStop(1, '#c43a4a');
  ctx.fillStyle = grad;
  ctx.fillText('DEFEAT', cx, y + 56);
  ctx.fillStyle = '#f0d8dc';
  ctx.font = 'italic 700 17px Georgia, serif';
  ctx.fillText(rival ? `${rival.name} snuffs your flame… this time.` : 'Your flame gutters…', cx, y + 102);
  ctx.restore();
  if (rival) drawPortrait(ctx, rival, cx - w * 0.14, y + h * 0.4, Math.min(88, h * 0.15));
  // Dimmed chain beads: the combo that never lit.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c8a8b4';
  ctx.font = '900 13px Verdana, sans-serif';
  ctx.fillText('THE CHAIN GOES DARK…', cx, y + h * 0.4 + 118);
  for (let i = 0; i < 5; i++) {
    const bx = cx + (i - 2) * 44;
    const by = y + h * 0.4 + 150 + Math.abs(i - 2) * 7;
    ctx.strokeStyle = 'rgba(200,170,190,0.4)';
    ctx.lineWidth = 2.5;
    if (i > 0) { ctx.beginPath(); ctx.moveTo(bx - 44 + 12, by - 4); ctx.lineTo(bx - 12, by); ctx.stroke(); }
    ctx.fillStyle = i === 0 ? '#8a6a4a' : '#4a3a52';
    ctx.beginPath(); ctx.ellipse(bx, by, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(220,190,200,0.5)';
    ctx.stroke();
  }
  ctx.restore();
  drawPlate(ctx, x + 30, y + h - 152, w - 60, 62, 'rgba(66,26,44,0.85)');
  // Snuffed lantern.
  ctx.save();
  ctx.translate(cx + w * 0.3, y + h * 0.42);
  ctx.fillStyle = 'rgba(120,110,140,0.85)';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 36, 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,50,80,0.9)';
  ctx.lineWidth = 2.5;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * 40 + 3, 36, 0.22, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,220,235,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -44);
  ctx.bezierCurveTo(-12, -66, 18, -82, 2, -106);
  ctx.stroke();
  ctx.restore();
  const rows = [['TURNS', stats.turns], ['DAMAGE', stats.damage], ['BEST CHAIN', `x${stats.bestChain}`]];
  rows.forEach(([label, value], i) => {
    const rx = cx + (i - 1) * Math.min(128, w / 3.4);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px Verdana, sans-serif';
    ctx.fillText(String(value), rx, y + h - 124);
    ctx.fillStyle = '#e0c4cc';
    ctx.font = '900 12px Verdana, sans-serif';
    ctx.fillText(label, rx, y + h - 100);
    ctx.restore();
  });
  if (opts.button) {
    drawButton(ctx, cx - 150, y + h - 76, 300, 58, opts.button, opts.action || 'retryDuel', null, { primary: true, fontSize: 22 });
  }
}

export function drawVictoryScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  const last = S.campaign.rivalIndex >= RIVALS.length;
  drawVictoryPanel(ctx, 190, 66, 900, 588, S.resultStats, S.resultRival, {
    button: last ? '♛ CHAMPION — PLAY AGAIN' : 'CLAIM REWARD ▶',
    action: last ? 'startCampaign' : 'victoryContinue',
  });
}

export function drawDefeatScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  drawDefeatPanel(ctx, 290, 66, 700, 588, S.resultStats, S.resultRival, { button: '↻ TRY AGAIN' });
  drawButton(ctx, 490, 664, 300, 46, 'BACK TO TITLE', 'title', null, { fontSize: 17 });
}

// Split result frame: victory dominant, defeat beside it — both real panels.
export function drawResultScreen(ctx) {
  drawCourtBackdrop(ctx, { noTable: true });
  drawVictoryPanel(ctx, 26, 40, 792, 640, S.resultStats, S.resultRival, { button: 'PLAY AGAIN ▶', action: 'startCampaign' });
  drawDefeatPanel(ctx, 838, 40, 416, 640, S.defeatStats, S.defeatRival, { button: 'TRY AGAIN' });
}
