// The lantern-court table and the duel screen: layered dusk backdrop, felt
// with a diamond pattern, three lanes, both hands, both life totals, energy,
// intent, chain, relics, piles and score — the whole duel readable at once.

import { S, addHit, VIEW_W, VIEW_H } from './game-state.js';
import { cardById, SUITS } from './cards-catalog.js';
import { chainOf, chainBonus, effectiveCost, creatureAtk } from './duel-engine.js';
import { chainMultiplier, extendsChain } from './combo-rules.js';
import { drawCard, drawCardBack, drawLaneCreature, drawPortrait, drawSuitIcon, roundRectPath, fitFont } from './render-cards.js';
import { drawPlate, drawButton, drawHpBar, drawEnergyOrbs, drawChip, drawIntentPlate, drawChainMeter, drawRelicShelf, drawPile } from './hud-panels.js';
import { mulberry32 } from './seeded-random.js';

export const LANE_CENTERS = [430, 640, 850];
export const LANE_W = 196;
export const ENEMY_LANE_Y = 166;
export const PLAYER_LANE_Y = 320;
export const LANE_H = 132;
export const HAND_Y = 502;
export const HAND_CARD_W = 136;
export const HAND_CARD_H = 190;

export function handCardPos(index, count) {
  const step = count <= 5 ? 140 : Math.min(140, 620 / (count - 1));
  const total = HAND_CARD_W + step * (count - 1);
  return { x: 640 - total / 2 + index * step, y: HAND_Y };
}
export const laneCenter = (side, lane) => ({
  x: LANE_CENTERS[lane],
  y: (side === 'foe' ? ENEMY_LANE_Y : PLAYER_LANE_Y) + LANE_H / 2,
});
export const heroCenter = (side) => (side === 'foe' ? { x: 178, y: 64 } : { x: 164, y: 578 });

const PLAYER_WHO = { name: 'You', suit: 'star', robe: '#14555c', skin: '#f2c49b', hair: '#1c1428', hat: 'circlet' };

// Layered illustrated backdrop: dusk sky, rooftops, lantern strings, banners,
// patterned felt table with a wooden rim and candles.
export function drawCourtBackdrop(ctx, opts = {}) {
  const t = S.time;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#1b0f3a');
  sky.addColorStop(0.42, '#4a1850');
  sky.addColorStop(0.72, '#8a2b3a');
  sky.addColorStop(1, '#2a1030');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Stars.
  const rng = mulberry32(777);
  ctx.fillStyle = '#fff3d0';
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.25 + rng() * 0.65;
    ctx.beginPath();
    ctx.arc(rng() * VIEW_W, rng() * 300, 0.8 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon.
  const moonGlow = ctx.createRadialGradient(1086, 86, 8, 1086, 86, 150);
  moonGlow.addColorStop(0, 'rgba(255,238,196,0.9)');
  moonGlow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(920, 0, 340, 260);
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath(); ctx.arc(1086, 86, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(230,205,160,0.7)';
  for (const [ox, oy, r] of [[-14, -8, 8], [12, 14, 6], [18, -18, 5]]) {
    ctx.beginPath(); ctx.arc(1086 + ox, 86 + oy, r, 0, Math.PI * 2); ctx.fill();
  }
  // Rooftop silhouettes with lit windows.
  ctx.fillStyle = 'rgba(18,8,32,0.92)';
  const roofs = [[-30, 150, 300, 90], [210, 118, 240, 70], [830, 128, 260, 76], [1060, 158, 260, 96], [470, 96, 340, 56]];
  for (const [x, y, w, h] of roofs) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 14, y + 18);
    ctx.quadraticCurveTo(x + w / 2, y - 26, x + w - 14, y + 18);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x + w / 2 - 7, y - 34, 14, 26);
  }
  ctx.fillStyle = 'rgba(255,196,96,0.9)';
  const winRng = mulberry32(4242);
  for (let i = 0; i < 46; i++) {
    const x = winRng() * VIEW_W;
    const y = 120 + winRng() * 90;
    ctx.globalAlpha = 0.5 + winRng() * 0.5;
    ctx.fillRect(x, y, 7, 10);
  }
  ctx.globalAlpha = 1;
  // Hanging lantern strings.
  for (const [yBase, sag, count, seed] of [[26, 44, 9, 11], [64, 34, 7, 23]]) {
    const r2 = mulberry32(seed);
    ctx.strokeStyle = 'rgba(16,8,26,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, yBase);
    ctx.quadraticCurveTo(VIEW_W / 2, yBase + sag * 2, VIEW_W + 10, yBase);
    ctx.stroke();
    const colors = ['#ffb347', '#ff7a6a', '#8fd8ff', '#b7ec9a', '#d98cff'];
    for (let i = 0; i < count; i++) {
      const f = (i + 0.5) / count;
      const x = f * VIEW_W;
      const y = yBase + sag * 2 * 2 * f * (1 - f) + 16 + Math.sin(t * 1.4 + i * 1.7) * 2.5;
      const color = colors[Math.floor(r2() * colors.length)];
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 44);
      glow.addColorStop(0, 'rgba(255,216,140,0.75)');
      glow.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(x, y, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,40,10,0.65)';
      ctx.lineWidth = 1.4;
      for (const k of [-0.55, 0, 0.55]) {
        ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) * 20 + 2, 17, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#5c2e05';
      ctx.fillRect(x - 7, y - 21, 14, 5);
      ctx.fillRect(x - 7, y + 16, 14, 5);
    }
  }
  if (opts.noTable) return;
  // Felt table with wooden rim.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  const rim = ctx.createLinearGradient(0, 120, 0, VIEW_H);
  rim.addColorStop(0, '#7a4420');
  rim.addColorStop(1, '#472410');
  ctx.fillStyle = rim;
  roundRectPath(ctx, 318, 146, 644, 330, 42);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  const felt = ctx.createRadialGradient(640, 300, 80, 640, 320, 520);
  felt.addColorStop(0, '#1d6b5c');
  felt.addColorStop(0.62, '#14524a');
  felt.addColorStop(1, '#0b3833');
  ctx.fillStyle = felt;
  roundRectPath(ctx, 332, 158, 616, 306, 34);
  ctx.fill();
  ctx.save();
  roundRectPath(ctx, 332, 158, 616, 306, 34);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,226,160,0.13)';
  ctx.lineWidth = 1.6;
  for (let d = -480; d < 1100; d += 34) {
    ctx.beginPath(); ctx.moveTo(332 + d, 158); ctx.lineTo(332 + d + 306, 464); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(332 + d + 306, 158); ctx.lineTo(332 + d, 464); ctx.stroke();
  }
  // Centre emblem: four suits around a lantern.
  ctx.globalAlpha = 0.5;
  drawSuitIcon(ctx, 'ember', 640, 262, 34);
  drawSuitIcon(ctx, 'tide', 692, 312, 34);
  drawSuitIcon(ctx, 'thorn', 640, 362, 34);
  drawSuitIcon(ctx, 'star', 588, 312, 34);
  ctx.globalAlpha = 1;
  const cg = ctx.createRadialGradient(640, 312, 2, 640, 312, 52);
  cg.addColorStop(0, 'rgba(255,224,150,0.85)');
  cg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(640, 312, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(640, 312, 17, 23, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(122,60,5,0.8)';
  ctx.lineWidth = 2;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath(); ctx.ellipse(640, 312, Math.abs(k) * 26 + 2, 23, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,215,106,0.65)';
  roundRectPath(ctx, 332, 158, 616, 306, 34);
  ctx.stroke();
  ctx.restore();
  // Candles at the table corners.
  for (const [x, y] of [[344, 176], [936, 176], [344, 446], [936, 446]]) {
    const flicker = Math.sin(t * 9 + x) * 1.6;
    const glow = ctx.createRadialGradient(x, y - 12, 2, x, y - 12, 42);
    glow.addColorStop(0, 'rgba(255,220,150,0.8)');
    glow.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 12, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4e4c4';
    ctx.fillRect(x - 6, y - 4, 12, 20);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(x + flicker * 0.4, y - 13, 4.6, 9 + flicker, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.ellipse(x + flicker * 0.4, y - 11, 2.2, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLaneSlot(ctx, lane, y, side, highlight) {
  const cx = LANE_CENTERS[lane];
  const x = cx - LANE_W / 2 + 8;
  const w = LANE_W - 16;
  ctx.save();
  ctx.fillStyle = highlight ? 'rgba(125,255,138,0.16)' : 'rgba(6,30,28,0.42)';
  roundRectPath(ctx, x, y, w, LANE_H, 14);
  ctx.fill();
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = highlight ? 3.5 : 2;
  ctx.strokeStyle = highlight ? '#7dff8a' : 'rgba(255,226,160,0.4)';
  roundRectPath(ctx, x, y, w, LANE_H, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = highlight ? '#baffc2' : 'rgba(255,240,210,0.55)';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(highlight ? `▼ PLAY HERE · LANE ${lane + 1}` : `LANE ${lane + 1}`, cx, y + LANE_H / 2 - 12);
  ctx.font = '700 12px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,240,210,0.45)';
  ctx.fillText(side === 'foe' ? 'rival creature' : 'your creature', cx, y + LANE_H / 2 + 12);
  ctx.restore();
}

function drawHeroPlate(ctx, x, y, w, who, side, sideKey, opts = {}) {
  const duel = S.duel;
  drawPlate(ctx, x, y, w, 104);
  drawPortrait(ctx, who, x + 54, y + 52, 44);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e0';
  fitFont(ctx, who.name, w - 118, 20, 800);
  ctx.fillText(who.name, x + 108, y + 24);
  ctx.fillStyle = '#d8c8f0';
  ctx.font = '700 12.5px Verdana, sans-serif';
  ctx.fillText(opts.subtitle || '', x + 108, y + 45);
  ctx.restore();
  drawHpBar(ctx, x + 108, y + 58, w - 122, side.hp, side.maxHp);
  let chipX = x + 108;
  if (side.block > 0) chipX += drawChip(ctx, chipX, y + 88 - 13, `⛨ BLOCK ${side.block}`, '#1d6fd8') + 8;
  if (side.burn > 0) drawChip(ctx, chipX, y + 75, `♨ BURN ${side.burn}`, '#e8491d');
  if (sideKey === 'foe') addHit(x, y, w, 104, 'rivalFace');
}

export function drawDuelScreen(ctx) {
  const duel = S.duel;
  const campaign = S.campaign;
  drawCourtBackdrop(ctx);

  // Rival plate + intent + rival hand backs + score plate.
  drawHeroPlate(ctx, 14, 10, 332, duel.rival, duel.foe, 'foe', { subtitle: duel.rival.title });
  drawIntentPlate(ctx, 358, 10, 470, 62, duel.intent, S.time);
  const foeHand = duel.foe.hand.length;
  ctx.save();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '900 12.5px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`RIVAL HAND · ${foeHand} CARDS`, 593, 80);
  ctx.restore();
  for (let i = 0; i < foeHand; i++) {
    const bx = 593 - (foeHand * 56) / 2 + i * 56;
    ctx.save();
    ctx.translate(bx + 26, 125);
    ctx.rotate((i - (foeHand - 1) / 2) * 0.06);
    drawCardBack(ctx, -26, -38, 52, 76);
    ctx.restore();
  }
  drawPlate(ctx, 842, 10, 424, 104);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.fillText(`ROUND ${duel.round} · RIVAL ${campaign.rivalIndex + 1} OF 5`, 1054, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px Verdana, sans-serif';
  ctx.fillText(`♛ ${campaign.crowns} CROWNS`, 960, 64);
  ctx.fillStyle = '#ffe97a';
  ctx.fillText(`● ${campaign.gold} GOLD`, 1150, 64);
  ctx.fillStyle = '#d8c8f0';
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('36 CARDS · 4 SUITS · 12 RELICS · 5 RIVALS', 1054, 94);
  ctx.restore();

  // Left rail: chain meter, relic shelf, duel log.
  const links = chainOf(duel, 'player');
  drawChainMeter(ctx, 14, 126, 300, links, chainMultiplier(links, chainBonus(duel)));
  drawRelicShelf(ctx, 14, 228, 300, campaign.relics);
  drawPlate(ctx, 14, 346, 300, 120);
  ctx.save();
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DUEL LOG', 28, 366);
  ctx.fillStyle = '#f2e8ff';
  ctx.font = '600 13.5px Georgia, serif';
  duel.log.slice(-4).forEach((line, i) => {
    fitFont(ctx, line, 272, 13.5, 600);
    ctx.fillText(line, 28, 390 + i * 19);
  });
  ctx.restore();

  // Right rail: piles, deck composition, buttons.
  drawPlate(ctx, 966, 126, 300, 168);
  ctx.save();
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOUR DECK', 1116, 146);
  ctx.restore();
  drawPile(ctx, 1012, 156, 'DRAW', duel.player.deck.length);
  drawPile(ctx, 1128, 156, 'DISCARD', duel.player.discard.length);
  ctx.save();
  ctx.fillStyle = '#f2e8ff';
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`HAND ${duel.player.hand.length} · DECK ${campaign.deck.length} CARDS`, 1116, 282);
  ctx.restore();
  drawButton(ctx, 966, 306, 144, 46, S.muted ? '🔇 SOUND OFF' : '🔊 SOUND ON', 'mute', null, { fontSize: 15 });
  drawButton(ctx, 1122, 306, 144, 46, '☰ MENU', 'menu', null, { fontSize: 16 });
  drawPlate(ctx, 966, 362, 300, 104);
  ctx.save();
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOW CHAINS WORK', 1116, 382);
  ctx.fillStyle = '#f2e8ff';
  ctx.font = '600 13.5px Georgia, serif';
  ctx.fillText('Match the suit, or play a card', 1116, 404);
  ctx.fillText('costing exactly 1 more, to grow', 1116, 423);
  ctx.fillText('the chain and multiply damage.', 1116, 442);
  ctx.restore();

  // Lanes.
  const selectedCard = S.selected >= 0 ? cardById[duel.player.hand[S.selected]] : null;
  for (let lane = 0; lane < 3; lane++) {
    const cx = LANE_CENTERS[lane];
    const foeCreature = duel.foe.lanes[lane];
    if (foeCreature) {
      const targetable = selectedCard && selectedCard.type === 'spell' && selectedCard.effect === 'damage';
      drawLaneCreature(ctx, cardById[foeCreature.cardId], foeCreature, cx - LANE_W / 2 + 8, ENEMY_LANE_Y, LANE_W - 16, LANE_H, {
        atk: creatureAtk(foeCreature), targetable,
      });
      addHit(cx - LANE_W / 2 + 8, ENEMY_LANE_Y, LANE_W - 16, LANE_H, 'foeCreature', lane);
    } else {
      drawLaneSlot(ctx, lane, ENEMY_LANE_Y, 'foe', false);
    }
    // Lane medallion between the rows.
    ctx.save();
    ctx.fillStyle = '#341554';
    ctx.beginPath(); ctx.arc(cx, 309, 15, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffd76a';
    ctx.stroke();
    ctx.fillStyle = '#ffe97a';
    ctx.font = '900 14px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(lane + 1), cx, 310);
    ctx.restore();

    const myCreature = duel.player.lanes[lane];
    if (myCreature) {
      drawLaneCreature(ctx, cardById[myCreature.cardId], myCreature, cx - LANE_W / 2 + 8, PLAYER_LANE_Y, LANE_W - 16, LANE_H, {
        atk: creatureAtk(myCreature),
      });
    } else {
      const highlight = selectedCard && selectedCard.type === 'creature';
      drawLaneSlot(ctx, lane, PLAYER_LANE_Y, 'player', highlight);
      if (highlight) addHit(cx - LANE_W / 2 + 8, PLAYER_LANE_Y, LANE_W - 16, LANE_H, 'lane', lane);
    }
  }

  // Player plate with energy.
  drawPlate(ctx, 14, 486, 300, 220);
  drawPortrait(ctx, PLAYER_WHO, 78, 556, 52);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e0';
  fitFont(ctx, 'You · Lantern-Keeper', 158, 21, 800);
  ctx.fillText('You · Lantern-Keeper', 142, 524);
  ctx.fillStyle = '#d8c8f0';
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText(`Deck ${campaign.deck.length} cards · ${campaign.relics.length} relics`, 142, 548);
  ctx.restore();
  drawHpBar(ctx, 142, 562, 158, duel.player.hp, duel.player.maxHp);
  let chipX = 30;
  if (duel.player.block > 0) chipX += drawChip(ctx, chipX, 618, `⛨ BLOCK ${duel.player.block}`, '#1d6fd8') + 8;
  if (duel.player.burn > 0) drawChip(ctx, chipX, 618, `♨ BURN ${duel.player.burn}`, '#e8491d');
  drawEnergyOrbs(ctx, 218, 656, duel.player.energy, duel.player.maxEnergy);

  // Hand: large fanned cards, playable glow, chain glow, selected lift.
  const hand = duel.player.hand;
  hand.forEach((id, i) => {
    const card = cardById[id];
    const pos = handCardPos(i, hand.length);
    const cost = effectiveCost(duel, 'player', card);
    const affordable = cost <= duel.player.energy && duel.phase === 'player';
    const lift = S.selected === i ? 30 : (S.hover && S.hover.action === 'hand' && S.hover.data === i ? 14 : 0);
    ctx.save();
    ctx.translate(pos.x + HAND_CARD_W / 2, pos.y + HAND_CARD_H / 2 - lift);
    ctx.rotate((i - (hand.length - 1) / 2) * 0.012);
    drawCard(ctx, card, -HAND_CARD_W / 2, -HAND_CARD_H / 2, HAND_CARD_W, HAND_CARD_H, {
      playable: affordable && S.selected !== i,
      chainGlow: affordable && extendsChain(duel.player.played, card),
      selected: S.selected === i,
      dim: !affordable,
      cost,
    });
    ctx.restore();
    addHit(pos.x, pos.y - lift, HAND_CARD_W, HAND_CARD_H, 'hand', i);
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,34,0.85)';
    ctx.beginPath(); ctx.arc(pos.x + 14, pos.y - lift + HAND_CARD_H - 12, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe97a';
    ctx.font = '900 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), pos.x + 14, pos.y - lift + HAND_CARD_H - 11);
    ctx.restore();
  });

  // Right-bottom: guidance + end turn.
  drawPlate(ctx, 966, 486, 300, 220);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 14px Verdana, sans-serif';
  ctx.fillText(selectedCard ? `SELECTED: ${selectedCard.name.toUpperCase()}` : 'YOUR MOVE', 1116, 512);
  ctx.fillStyle = '#f2e8ff';
  ctx.font = '600 14.5px Georgia, serif';
  const hint = selectedCard
    ? (selectedCard.type === 'creature'
      ? ['Click a glowing lane', 'to summon it.']
      : selectedCard.effect === 'damage'
        ? ['Click a rival creature,', 'or the rival portrait.']
        : ['Click the card again', 'to cast it.'])
    : ['Click a card, then a lane.', 'Keys 1–5 select · Enter ends turn.'];
  hint.forEach((line, i) => ctx.fillText(line, 1116, 540 + i * 20));
  ctx.fillStyle = '#ffb0a0';
  ctx.font = '700 13px Verdana, sans-serif';
  if (duel.intent && duel.intent.label.includes('DMG')) {
    ctx.fillText('⚠ Block or taunt before ending!', 1116, 592);
  }
  ctx.restore();
  drawButton(ctx, 986, 616, 260, 68, duel.phase === 'player' ? 'END TURN ▶' : 'RIVAL PLAYS…', 'endTurn', null, {
    primary: true, fontSize: 26, disabled: duel.phase !== 'player',
  });

  // Toast message.
  if (S.message && S.time < S.messageUntil) {
    ctx.save();
    ctx.font = '800 19px Georgia, serif';
    const w = ctx.measureText(S.message).width + 44;
    drawPlate(ctx, 640 - w / 2, 458, w, 38, 'rgba(52,21,84,0.94)');
    ctx.fillStyle = '#fff7e0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(S.message, 640, 478);
    ctx.restore();
  }
}

export { PLAYER_WHO };
export const suitColor = (key) => SUITS[key].main;
