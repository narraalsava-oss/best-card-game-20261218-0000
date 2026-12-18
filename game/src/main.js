// Lanternfall entry point: canvas scaling, the render loop, campaign flow
// (title → duel → reward → shop → next rival), and translating duel-engine
// events into animation, particles and synth sound.

import { S, VIEW_W, VIEW_H, say, easeOut } from './game-state.js';
import { STARTER_DECK, cardById, relicById } from './cards-catalog.js';
import { RIVALS } from './campaign-ladder.js';
import { createDuel, playCard, endPlayerTurn } from './duel-engine.js';
import { rollRewardChoices, rollShopStock, winGold, winCrowns, HEAL_PRICE, HEAL_AMOUNT, REMOVE_PRICE } from './shop-rewards.js';
import { loadProfile, recordResult } from './save-profile.js';
import { sfx, setMuted } from './audio-synth.js';
import { burst, floater, shakeScreen, cardFlight, dealHandAnimation, updateEffects, drawParticles, drawFloaters, tweenProgress } from './animations.js';
import { drawDuelScreen, laneCenter, heroCenter, handCardPos, HAND_Y } from './render-table.js';
import { drawTitleScreen, drawCollectionScreen, drawHowToScreen, drawRewardScreen, drawShopScreen, drawVictoryScreen, drawDefeatScreen, drawResultScreen } from './render-screens.js';
import { drawCard, drawCardBack } from './render-cards.js';
import { attachInput } from './input-controls.js';
import { stageShot } from './shots.js';
import { mulberry32 } from './seeded-random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

S.profile = loadProfile();
S.campaign = { rivalIndex: 0, deck: STARTER_DECK.slice(), relics: [], gold: 40, crowns: 0, hp: 30 };
let campaignSeed = 20261218;
let pendingResultAt = 0;

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
  canvas.style.width = `${Math.round(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.round(VIEW_H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

// ---- effects from engine events ----
function playEvents(events) {
  for (const event of events) {
    if (event.type === 'heroDamage') {
      const at = heroCenter(event.side);
      if (event.amount > 0) {
        floater(at.x, at.y - 30, `-${event.amount}`, event.side === 'foe' ? '#ff8a5a' : '#ff5a4e', event.amount >= 8 ? 48 : 36);
        burst(at.x, at.y, '#ffb347', 16, 220);
        if (event.amount >= 6) shakeScreen(7);
        sfx.hurt();
      } else if (event.blocked > 0) {
        floater(at.x, at.y - 30, `BLOCKED ${event.blocked}`, '#8fd8ff', 26);
        sfx.block();
      }
    } else if (event.type === 'creatureDamage') {
      const at = laneCenter(event.side, event.lane);
      floater(at.x, at.y - 44, `-${event.amount}`, '#ffd76a', 34);
      burst(at.x, at.y, '#ffe97a', 12, 190);
      sfx.hit();
    } else if (event.type === 'creatureDeath') {
      const at = laneCenter(event.side, event.lane);
      burst(at.x, at.y, '#d98cff', 26, 260);
      floater(at.x, at.y - 60, 'FALLEN!', '#e8c8ff', 26);
    } else if (event.type === 'attack') {
      const from = laneCenter(event.side, event.lane);
      const to = event.targetLane >= 0
        ? laneCenter(event.side === 'player' ? 'foe' : 'player', event.targetLane)
        : heroCenter(event.side === 'player' ? 'foe' : 'player');
      cardFlight(event.cardId, from.x, from.y, to.x, to.y, 0.34);
    } else if (event.type === 'summon') {
      const at = laneCenter(event.side, event.lane);
      burst(at.x, at.y + 30, '#b7ec9a', 14, 160);
      sfx.snap();
    } else if (event.type === 'heal') {
      const at = heroCenter(event.side);
      floater(at.x, at.y - 30, `+${event.amount} HP`, '#7dff8a', 32);
      sfx.heal();
    } else if (event.type === 'block') {
      const at = heroCenter(event.side);
      floater(at.x, at.y - 30, `+${event.amount} BLOCK`, '#8fd8ff', 28);
      sfx.block();
    } else if (event.type === 'status') {
      const at = event.lane >= 0 ? laneCenter(event.side, event.lane) : heroCenter(event.side);
      const names = { burn: '♨ BURN', soak: 'SOAK', thorn: 'THORN', starlight: '✦ STARLIGHT' };
      floater(at.x, at.y - 66, `${names[event.status] || event.status} +${event.amount}`, '#ffb0a0', 24);
    } else if (event.type === 'buff') {
      floater(640, 380, `ALL CREATURES +${event.amount} ATK`, '#7dff8a', 30);
    } else if (event.type === 'draw') {
      sfx.deal();
    }
  }
}

function maybeFinishDuel() {
  if (S.duel && S.duel.winner && !pendingResultAt) {
    pendingResultAt = S.time + 1.5;
    const won = S.duel.winner === 'player';
    if (won) {
      for (let i = 0; i < 5; i++) burst(340 + i * 150, 240, ['#ffd76a', '#ff7a6a', '#8fd8ff', '#b7ec9a', '#d98cff'][i], 24, 300);
      sfx.win();
    } else {
      shakeScreen(10);
      sfx.lose();
    }
  }
}

function finishDuel() {
  const duel = S.duel;
  const won = duel.winner === 'player';
  const campaign = S.campaign;
  S.resultRival = duel.rival;
  const goldEarned = won ? winGold(campaign.rivalIndex, campaign.relics) : 0;
  const crownsEarned = won ? winCrowns(duel) : 0;
  if (won) {
    campaign.gold += goldEarned;
    campaign.crowns += crownsEarned;
    campaign.hp = Math.min(30, Math.max(1, duel.player.hp) + 6); // the court tends your wounds between duels
    campaign.rivalIndex += 1;
    S.profile.rivalsBeaten = Math.max(S.profile.rivalsBeaten, campaign.rivalIndex);
    S.profile.crowns += crownsEarned;
  }
  S.resultStats = {
    turns: duel.stats.turns, damage: duel.stats.damageDealt,
    bestChain: duel.stats.bestChain, goldEarned, crownsEarned,
  };
  recordResult(S.profile, duel, won);
  S.screen = won ? 'victory' : 'defeat';
  status.textContent = won ? `Victory over ${duel.rival.name}` : `Defeat by ${duel.rival.name}`;
}

function startDuel() {
  const campaign = S.campaign;
  const rival = RIVALS[Math.min(campaign.rivalIndex, RIVALS.length - 1)];
  campaignSeed += 7919;
  S.duel = createDuel({
    deckIds: campaign.deck, relics: campaign.relics, rival,
    playerHp: Math.max(12, campaign.hp), seed: campaignSeed,
  });
  S.selected = -1;
  pendingResultAt = 0;
  S.screen = 'duel';
  dealHandAnimation(S.duel.player.hand.length, 1043, 200, HAND_Y + 98);
  sfx.deal();
  say(`${rival.name}: “${rival.taunt}”`, 3.2);
  status.textContent = `Duel against ${rival.name}. ${S.duel.intent.label}`;
}

function openShop() {
  const rng = mulberry32(campaignSeed + S.campaign.rivalIndex * 131);
  S.shop = { relics: rollShopStock(rng, S.campaign.relics), bought: [], healed: false, removed: false };
  S.screen = 'shop';
}

function tryPlay(handIndex, lane = -1, target = null) {
  const duel = S.duel;
  const card = cardById[duel.player.hand[handIndex]];
  const pos = handCardPos(handIndex, duel.player.hand.length);
  const result = playCard(duel, 'player', handIndex, lane, target);
  if (!result.ok) {
    say(result.reason);
    sfx.error();
    return false;
  }
  S.selected = -1;
  if (card.type === 'creature') {
    const at = laneCenter('player', lane);
    cardFlight(card.id, pos.x + 70, pos.y + 80, at.x, at.y, 0.4);
  }
  sfx.play(duel.player.played.length);
  playEvents(result.events);
  maybeFinishDuel();
  return true;
}

S.actions = {
  startCampaign() {
    S.campaign = { rivalIndex: 0, deck: STARTER_DECK.slice(), relics: [], gold: 40, crowns: 0, hp: 30 };
    sfx.click();
    startDuel();
  },
  title() { S.screen = 'title'; S.selected = -1; sfx.click(); },
  menu() { S.screen = 'title'; sfx.click(); },
  collection() { S.screen = 'collection'; sfx.click(); },
  howto() { S.screen = 'howto'; sfx.click(); },
  mute() { S.muted = !S.muted; setMuted(S.muted); },
  selectHand(index) {
    if (S.screen === 'duel') S.actions.hand(index);
  },
  hand(index) {
    const duel = S.duel;
    if (!duel || duel.phase !== 'player' || duel.winner) return;
    const card = cardById[duel.player.hand[index]];
    if (!card) return;
    if (S.selected === index) {
      // Second click casts a self-target spell; creatures/damage need a target.
      if (card.type === 'spell' && card.effect !== 'damage') tryPlay(index);
      else { S.selected = -1; sfx.flip(); }
      return;
    }
    S.selected = index;
    sfx.flip();
    say(card.type === 'creature'
      ? `${card.name} — click a glowing lane.`
      : card.effect === 'damage'
        ? `${card.name} — click a rival creature or portrait.`
        : `${card.name} — click it again to cast.`);
  },
  lane(lane) {
    if (S.selected >= 0) tryPlay(S.selected, lane);
  },
  foeCreature(lane) {
    if (S.selected < 0) return;
    const card = cardById[S.duel.player.hand[S.selected]];
    if (card && card.effect === 'damage') tryPlay(S.selected, -1, { kind: 'creature', lane });
  },
  rivalFace() {
    if (S.selected < 0) return;
    const card = cardById[S.duel.player.hand[S.selected]];
    if (card && card.effect === 'damage') tryPlay(S.selected, -1, { kind: 'hero' });
  },
  endTurn() {
    const duel = S.duel;
    if (!duel || duel.phase !== 'player' || duel.winner) return;
    S.selected = -1;
    sfx.click();
    const events = endPlayerTurn(duel);
    playEvents(events);
    if (!duel.winner) {
      sfx.deal();
      say(`Round ${duel.round} — ${duel.intent.label.toLowerCase()}`, 2.6);
    }
    maybeFinishDuel();
  },
  confirm() {
    if (S.screen === 'duel') S.actions.endTurn();
    else if (S.screen === 'title') S.actions.startCampaign();
    else if (S.screen === 'victory') S.actions.victoryContinue();
    else if (S.screen === 'defeat') S.actions.retryDuel();
  },
  back() {
    if (S.screen === 'duel' && S.selected >= 0) S.selected = -1;
    else if (S.screen !== 'title') S.screen = 'title';
  },
  emptyClick() {
    if (S.screen === 'duel') S.selected = -1;
  },
  victoryContinue() {
    if (S.campaign.rivalIndex >= RIVALS.length) { S.actions.startCampaign(); return; }
    const rng = mulberry32(campaignSeed + 17);
    S.reward = { choices: rollRewardChoices(rng, S.campaign.deck) };
    S.screen = 'reward';
    sfx.coin();
  },
  rewardCard(index) {
    const id = S.reward.choices[index];
    S.campaign.deck.push(id);
    say(`${cardById[id].name} joins your deck!`);
    sfx.coin();
    openShop();
  },
  rewardSkip() {
    S.campaign.gold += 30;
    sfx.coin();
    openShop();
  },
  shopRelic(index) {
    const id = S.shop.relics[index];
    const relic = relicById[id];
    if (S.campaign.gold < relic.price || S.shop.bought.includes(id)) return;
    S.campaign.gold -= relic.price;
    S.campaign.relics.push(id);
    S.shop.bought.push(id);
    sfx.coin();
  },
  shopHeal() {
    if (S.campaign.gold < HEAL_PRICE || S.shop.healed) return;
    S.campaign.gold -= HEAL_PRICE;
    S.campaign.hp = Math.min(30, S.campaign.hp + HEAL_AMOUNT);
    S.shop.healed = true;
    sfx.heal();
  },
  shopRemove() {
    if (S.campaign.gold < REMOVE_PRICE || S.shop.removed || S.campaign.deck.length <= 12) return;
    // Thin the weakest card: lowest cost common, preferring duplicates.
    const counts = {};
    for (const id of S.campaign.deck) counts[id] = (counts[id] || 0) + 1;
    let worst = -1;
    let worstScore = Infinity;
    S.campaign.deck.forEach((id, i) => {
      const card = cardById[id];
      const score = card.cost * 10 + card.atk + card.hp - (counts[id] > 1 ? 6 : 0)
        + (card.rarity === 'legendary' ? 100 : card.rarity === 'epic' ? 50 : 0);
      if (score < worstScore) { worstScore = score; worst = i; }
    });
    const [removed] = S.campaign.deck.splice(worst, 1);
    S.campaign.gold -= REMOVE_PRICE;
    S.shop.removed = true;
    say(`${cardById[removed].name} leaves the deck.`);
    sfx.coin();
  },
  shopDone() { sfx.click(); startDuel(); },
  retryDuel() {
    S.campaign.hp = Math.max(24, S.campaign.hp);
    sfx.click();
    startDuel();
  },
};

attachInput(canvas, toGameCoords);

// Screenshot staging via ?shot=cover|title|shop|result (deterministic).
const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) stageShot(shotName);

function drawFlights() {
  for (const tween of S.tweens) {
    const t = tweenProgress(tween);
    if (t <= 0) continue;
    const e = easeOut(t);
    const x = tween.fromX + (tween.toX - tween.fromX) * e;
    const y = tween.fromY + (tween.toY - tween.fromY) * e - Math.sin(e * Math.PI) * 46;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((1 - e) * 0.5);
    const flip = Math.abs(Math.cos(e * Math.PI));
    ctx.scale(Math.max(0.12, flip), 1);
    if (tween.kind === 'flight' && tween.cardId) {
      drawCard(ctx, cardById[tween.cardId], -46, -64, 92, 128, {});
    } else {
      drawCardBack(ctx, -46, -64, 92, 128);
    }
    ctx.restore();
  }
}

const SCREENS = {
  title: drawTitleScreen,
  collection: drawCollectionScreen,
  howto: drawHowToScreen,
  duel: drawDuelScreen,
  reward: drawRewardScreen,
  shop: drawShopScreen,
  victory: drawVictoryScreen,
  defeat: drawDefeatScreen,
  result: drawResultScreen,
};

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!S.frozen) {
    S.time += dt;
    updateEffects(dt);
    if (pendingResultAt && S.time >= pendingResultAt) {
      pendingResultAt = 0;
      finishDuel();
    }
  }
  const scaleX = canvas.width / VIEW_W;
  const scaleY = canvas.height / VIEW_H;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  if (S.shake > 0) {
    ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  }
  S.hits = [];
  (SCREENS[S.screen] || drawTitleScreen)(ctx);
  drawFlights();
  drawParticles(ctx);
  drawFloaters(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
