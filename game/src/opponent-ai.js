// The rival's brain. Its next play is chosen one turn early and telegraphed on
// the intent plate, so the player can read it and counter (block, taunt lane,
// kill the threatened lane). Extra plays after the intent are greedy and fair:
// the rival obeys the same energy, lane and chain rules as the player.

import { cardById } from './cards-catalog.js';

export function intentLabel(card, lane) {
  if (card.type === 'creature') return `NEXT: ${card.name} · ${card.atk}/${card.hp} → LANE ${lane + 1}`;
  if (card.effect === 'damage') return `NEXT: ${card.name} · ${card.amount} DMG TO YOU`;
  if (card.effect === 'damageAll') return `NEXT: ${card.name} · ${card.amount} DMG TO ALL`;
  if (card.effect === 'block') return `NEXT: ${card.name} · +${card.amount} BLOCK`;
  if (card.effect === 'heal') return `NEXT: ${card.name} · HEALS ${card.amount}`;
  if (card.effect === 'draw') return `NEXT: ${card.name} · DRAWS ${card.amount}`;
  if (card.effect === 'buff') return `NEXT: ${card.name} · +${card.amount} ATK TO ALL`;
  return `NEXT: ${card.name}`;
}

// Pick the lane a creature wants: face damage through an empty lane first,
// otherwise trade into the weakest opposing creature it can kill.
export function bestLaneFor(duel, card) {
  const foe = duel.foe;
  const mine = duel.player;
  let best = -1;
  let bestScore = -Infinity;
  for (let lane = 0; lane < 3; lane++) {
    if (foe.lanes[lane]) continue;
    const target = mine.lanes[lane];
    let score = 0;
    if (!target) score = 10 + card.atk; // open lane = face damage
    else if (card.atk >= target.hp) score = 8 + target.atk; // clean kill
    else score = 3 + card.atk - target.atk;
    if (target && target.effect === 'taunt') score += 2;
    if (score > bestScore) { bestScore = score; best = lane; }
  }
  return best;
}

function cardValue(duel, card) {
  const foe = duel.foe;
  const mine = duel.player;
  if (card.type === 'creature') {
    const lane = bestLaneFor(duel, card);
    if (lane < 0) return -1;
    return card.atk * 2 + card.hp + (mine.lanes[lane] ? 0 : 4);
  }
  switch (card.effect) {
    case 'damage': return card.amount >= mine.hp + mine.block ? 100 : card.amount * 1.6;
    case 'damageAll': return mine.lanes.filter(Boolean).length * card.amount * 1.4;
    case 'heal': return foe.hp < foe.maxHp - 3 ? card.amount : 1;
    case 'block': return card.amount * 0.8;
    case 'draw': return 5;
    case 'buff': return foe.lanes.filter(Boolean).length * card.amount * 1.5;
    default: return 3;
  }
}

// Choose (but do not play) the telegraphed intent from the rival's hand,
// assuming next turn's full energy. Returns null if nothing is playable.
export function chooseIntent(duel) {
  const foe = duel.foe;
  let best = null;
  foe.hand.forEach((id, handIndex) => {
    const card = cardById[id];
    if (card.cost > foe.maxEnergy) return;
    const value = cardValue(duel, card);
    if (value < 0) return;
    if (!best || value > best.value) {
      best = { cardId: id, handIndex, lane: card.type === 'creature' ? bestLaneFor(duel, card) : -1, value };
    }
  });
  if (!best) return { cardId: null, lane: -1, label: 'NEXT: RIVAL WAITS…' };
  const card = cardById[best.cardId];
  return { cardId: best.cardId, lane: best.lane, label: intentLabel(card, best.lane) };
}

// Greedy extra plays once the intent is spent: highest value affordable card,
// repeated until energy or hand runs out. Returns plan steps for the engine.
export function planExtraPlays(duel, energyLeft, handIds) {
  const plan = [];
  let energy = energyLeft;
  const hand = handIds.slice();
  for (;;) {
    let best = null;
    hand.forEach((id, i) => {
      const card = cardById[id];
      if (card.cost > energy) return;
      const value = cardValue(duel, card);
      if (value <= 0) return;
      if (!best || value > best.value) best = { id, i, value, card };
    });
    if (!best) break;
    plan.push({ cardId: best.id, lane: best.card.type === 'creature' ? bestLaneFor(duel, best.card) : -1 });
    energy -= best.card.cost;
    hand.splice(best.i, 1);
    if (plan.length > 5) break;
  }
  return plan;
}
