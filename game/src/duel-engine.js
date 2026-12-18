// The duel rules: three lanes, five-card hands, three energy a turn, a Chain
// that multiplies damage, status effects, telegraphed rival intent and relic
// passives. Pure state transitions — rendering and sound read the event list
// each action returns, so the same engine drives play and screenshot scenes.

import { cardById } from './cards-catalog.js';
import { chainLinks, chainDamage } from './combo-rules.js';
import { chooseIntent, planExtraPlays, bestLaneFor } from './opponent-ai.js';
import { mulberry32, shuffleWith } from './seeded-random.js';

let uidCounter = 1;

function makeSide(hp, energy, deckIds, rng) {
  return {
    hp, maxHp: hp, block: 0, energy, maxEnergy: energy,
    hand: [], deck: shuffleWith(rng, deckIds), discard: [],
    lanes: [null, null, null], played: [], burn: 0,
  };
}

export function createDuel({ deckIds, relics = [], rival, playerHp = 30, seed = 1 }) {
  const rng = mulberry32(seed);
  const duel = {
    rival, relics, rng, round: 1, phase: 'player', winner: null,
    player: makeSide(playerHp, 3 + (relics.includes('brass-lantern') ? 1 : 0), deckIds, rng),
    foe: makeSide(rival.hp, rival.energy, rival.deck, rng),
    intent: null, log: [`${rival.name} lights the court. Your move!`],
    stats: { damageDealt: 0, bestChain: 1, turns: 1, cardsPlayed: 0 },
  };
  if (relics.includes('paper-crane')) duel.player.block = 8;
  drawCards(duel, 'player', 5);
  drawCards(duel, 'foe', 5);
  duel.intent = chooseIntent(duel);
  return duel;
}

export function drawCards(duel, sideKey, count) {
  const side = duel[sideKey];
  for (let i = 0; i < count; i++) {
    if (!side.deck.length) {
      if (!side.discard.length) return;
      side.deck = shuffleWith(duel.rng, side.discard);
      side.discard = [];
    }
    if (side.hand.length < 8) side.hand.push(side.deck.pop());
  }
}

export function effectiveCost(duel, sideKey, card) {
  const side = duel[sideKey];
  let cost = card.cost;
  if (sideKey === 'player' && duel.relics.includes('gilded-die') && side.played.length === 0) {
    cost = Math.max(0, cost - 1);
  }
  return cost;
}

export const chainOf = (duel, sideKey) => chainLinks(duel[sideKey].played);
export const chainBonus = (duel) => (duel.relics.includes('star-compass') ? 0.1 : 0);

function log(duel, text) {
  duel.log.push(text);
  if (duel.log.length > 4) duel.log.shift();
}

function checkWinner(duel) {
  if (duel.winner) return;
  if (duel.foe.hp <= 0) duel.winner = 'player';
  else if (duel.player.hp <= 0) duel.winner = 'foe';
  if (duel.winner) duel.phase = 'over';
}

// Damage a hero through block; returns HP actually lost.
export function damageHero(duel, sideKey, amount, events, source = '') {
  const side = duel[sideKey];
  const blocked = Math.min(side.block, amount);
  side.block -= blocked;
  const lost = amount - blocked;
  side.hp -= lost;
  if (sideKey === 'foe') duel.stats.damageDealt += lost;
  events.push({ type: 'heroDamage', side: sideKey, amount: lost, blocked, source });
  if (sideKey === 'player' && lost > 0 && duel.relics.includes('thorn-crown')) {
    duel.foe.hp -= 1;
    events.push({ type: 'heroDamage', side: 'foe', amount: 1, blocked: 0, source: 'Thorn Crown' });
  }
  checkWinner(duel);
  return lost;
}

export function damageCreature(duel, sideKey, lane, amount, events, source = '') {
  const side = duel[sideKey];
  const creature = side.lanes[lane];
  if (!creature) return 0;
  creature.hp -= amount;
  events.push({ type: 'creatureDamage', side: sideKey, lane, amount, source, cardId: creature.cardId });
  if (creature.hp <= 0) {
    side.lanes[lane] = null;
    side.discard.push(creature.cardId);
    events.push({ type: 'creatureDeath', side: sideKey, lane, cardId: creature.cardId });
    log(duel, `${cardById[creature.cardId].name} falls in lane ${lane + 1}.`);
  }
  return amount;
}

function applyOnHit(duel, attackerSide, attackerCard, targetSide, targetLane, events) {
  if (!attackerCard) return;
  const bonus = attackerSide === 'player' && duel.relics.includes('ember-heart') ? 1 : 0;
  const target = targetLane >= 0 ? duel[targetSide].lanes[targetLane] : null;
  if (attackerCard.effect === 'burn') {
    const stacks = attackerCard.amount + bonus;
    if (target) target.statuses.burn += stacks;
    else duel[targetSide].burn += stacks;
    events.push({ type: 'status', side: targetSide, lane: targetLane, status: 'burn', amount: stacks });
  } else if (attackerCard.effect === 'soak' && target) {
    target.statuses.soak += attackerCard.amount;
    events.push({ type: 'status', side: targetSide, lane: targetLane, status: 'soak', amount: attackerCard.amount });
  } else if (attackerCard.effect === 'splash') {
    for (const lane of [targetLane - 1, targetLane + 1]) {
      if (lane >= 0 && lane < 3 && duel[targetSide].lanes[lane]) {
        damageCreature(duel, targetSide, lane, attackerCard.amount, events, 'Splash');
      }
    }
  }
}

function summon(duel, sideKey, card, lane, events) {
  const hpBonus = sideKey === 'player' && duel.relics.includes('iron-fan') ? 1 : 0;
  const creature = {
    uid: uidCounter++, cardId: card.id, atk: card.atk, hp: card.hp + hpBonus,
    maxHp: card.hp + hpBonus, effect: card.effect, amount: card.amount,
    statuses: { burn: 0, soak: 0, thorn: 0, starlight: 0 }, bornRound: duel.round,
  };
  duel[sideKey].lanes[lane] = creature;
  events.push({ type: 'summon', side: sideKey, lane, cardId: card.id });
  // When-played effects.
  if (card.effect === 'draw') drawCards(duel, sideKey, card.amount);
  if (card.effect === 'block') duel[sideKey].block += card.amount;
  if (card.effect === 'heal') duel[sideKey].hp = Math.min(duel[sideKey].maxHp, duel[sideKey].hp + card.amount);
  if (card.effect === 'starlight') {
    const allies = duel[sideKey].lanes.filter((c) => c && c !== creature);
    const target = allies.sort((a, b) => b.atk - a.atk)[0] || creature;
    target.statuses.starlight += card.amount;
    events.push({ type: 'status', side: sideKey, lane: duel[sideKey].lanes.indexOf(target), status: 'starlight', amount: card.amount });
  }
  return creature;
}

function castSpell(duel, sideKey, card, target, events) {
  const foeKey = sideKey === 'player' ? 'foe' : 'player';
  const links = chainOf(duel, sideKey);
  const boosted = (n) => chainDamage(n, links, sideKey === 'player' ? chainBonus(duel) : 0);
  switch (card.effect) {
    case 'damage':
      if (target && target.kind === 'creature') {
        damageCreature(duel, foeKey, target.lane, boosted(card.amount), events, card.name);
        applyOnHit(duel, sideKey, { effect: card.suit === 'ember' ? 'burn' : 'none', amount: 1 }, foeKey, target.lane, events);
      } else {
        damageHero(duel, foeKey, boosted(card.amount), events, card.name);
      }
      break;
    case 'damageAll':
      for (let lane = 0; lane < 3; lane++) {
        if (duel[foeKey].lanes[lane]) damageCreature(duel, foeKey, lane, boosted(card.amount), events, card.name);
      }
      damageHero(duel, foeKey, Math.ceil(boosted(card.amount) / 2), events, card.name);
      break;
    case 'statusAll':
      for (let lane = 0; lane < 3; lane++) {
        const c = duel[foeKey].lanes[lane];
        if (c) { c.statuses.soak += card.amount; damageCreature(duel, foeKey, lane, card.amount, events, card.name); }
      }
      break;
    case 'block': duel[sideKey].block += card.amount; events.push({ type: 'block', side: sideKey, amount: card.amount }); break;
    case 'draw': drawCards(duel, sideKey, card.amount); events.push({ type: 'draw', side: sideKey, amount: card.amount }); break;
    case 'heal':
      duel[sideKey].hp = Math.min(duel[sideKey].maxHp, duel[sideKey].hp + card.amount);
      events.push({ type: 'heal', side: sideKey, amount: card.amount });
      break;
    case 'buff':
      duel[sideKey].lanes.forEach((c) => { if (c) c.atk += card.amount; });
      events.push({ type: 'buff', side: sideKey, amount: card.amount });
      break;
    default: break;
  }
}

// Play hand[handIndex] for a side. Creatures need a free lane; damage spells
// take target {kind:'hero'} or {kind:'creature', lane}; other spells ignore it.
export function playCard(duel, sideKey, handIndex, lane = -1, target = null) {
  const side = duel[sideKey];
  const events = [];
  const cardId = side.hand[handIndex];
  if (!cardId || duel.winner) return { ok: false, reason: 'No card there.', events };
  const card = cardById[cardId];
  const cost = effectiveCost(duel, sideKey, card);
  if (cost > side.energy) return { ok: false, reason: `Needs ${cost} energy.`, events };
  if (card.type === 'creature') {
    if (lane < 0 || lane > 2) return { ok: false, reason: 'Pick a lane for it.', events };
    if (side.lanes[lane]) return { ok: false, reason: 'That lane is taken.', events };
  }
  side.energy -= cost;
  side.hand.splice(handIndex, 1);
  side.played.push(card);
  if (sideKey === 'player') {
    duel.stats.cardsPlayed += 1;
    duel.stats.bestChain = Math.max(duel.stats.bestChain, chainOf(duel, 'player'));
  }
  if (card.type === 'creature') summon(duel, sideKey, card, lane, events);
  else { castSpell(duel, sideKey, card, target, events); side.discard.push(cardId); }
  log(duel, `${sideKey === 'player' ? 'You play' : duel.rival.name + ' plays'} ${card.name}.`);
  checkWinner(duel);
  return { ok: true, events, card };
}

export const creatureAtk = (c) => Math.max(0, c.atk - c.statuses.soak + c.statuses.starlight);
export const creatureThorns = (c) => (c.effect === 'thorn' ? c.amount : 0) + c.statuses.thorn;

// One side's creatures strike: lane opponent, else a taunt creature anywhere,
// else the rival's face. Chain multiplier applies to the whole volley.
function creatureVolley(duel, sideKey, events) {
  const foeKey = sideKey === 'player' ? 'foe' : 'player';
  const links = chainOf(duel, sideKey);
  for (let lane = 0; lane < 3; lane++) {
    if (duel.winner) return;
    const attacker = duel[sideKey].lanes[lane];
    if (!attacker) continue;
    const raw = creatureAtk(attacker);
    if (raw <= 0) continue;
    const damage = chainDamage(raw, links, sideKey === 'player' ? chainBonus(duel) : 0);
    const card = cardById[attacker.cardId];
    let targetLane = duel[foeKey].lanes[lane] ? lane : -1;
    if (targetLane < 0) {
      const tauntLane = duel[foeKey].lanes.findIndex((c) => c && c.effect === 'taunt');
      if (tauntLane >= 0) targetLane = tauntLane;
    }
    events.push({ type: 'attack', side: sideKey, lane, targetLane, amount: damage, cardId: attacker.cardId });
    if (targetLane >= 0) {
      const defender = duel[foeKey].lanes[targetLane];
      const thorns = defender ? creatureThorns(defender) : 0;
      damageCreature(duel, foeKey, targetLane, damage, events, card.name);
      applyOnHit(duel, sideKey, card, foeKey, targetLane, events);
      if (thorns > 0 && duel[sideKey].lanes[lane]) {
        damageCreature(duel, sideKey, lane, thorns, events, 'Thorns');
      }
    } else {
      damageHero(duel, foeKey, damage, events, card.name);
      applyOnHit(duel, sideKey, card, foeKey, -1, events);
    }
  }
}

function tickStatuses(duel, sideKey, events) {
  const side = duel[sideKey];
  if (side.burn > 0) {
    damageHero(duel, sideKey, side.burn, events, 'Burn');
    log(duel, `Burn bites for ${side.burn}.`);
    side.burn = Math.max(0, side.burn - 1);
  }
  for (let lane = 0; lane < 3; lane++) {
    const c = side.lanes[lane];
    if (c && c.statuses.burn > 0) {
      damageCreature(duel, sideKey, lane, c.statuses.burn, events, 'Burn');
      if (side.lanes[lane]) side.lanes[lane].statuses.burn = Math.max(0, side.lanes[lane].statuses.burn - 1);
    }
  }
}

function beginTurn(duel, sideKey, events) {
  const side = duel[sideKey];
  side.played = [];
  side.energy = side.maxEnergy;
  const keepsBlock = sideKey === 'player' && duel.relics.includes('tide-pearl');
  if (!keepsBlock) side.block = 0;
  tickStatuses(duel, sideKey, events);
  if (sideKey === 'player' && duel.relics.includes('moon-teapot')) {
    side.hp = Math.min(side.maxHp, side.hp + 2);
  }
  const draws = 1 + (sideKey === 'player' && duel.relics.includes('jade-abacus') ? 1 : 0);
  drawCards(duel, sideKey, draws);
}

// End the player's turn: your creatures strike, then the rival executes its
// telegraphed intent plus greedy extras, its creatures strike, a fresh intent
// is telegraphed, and your next turn begins. Returns every event for effects.
export function endPlayerTurn(duel) {
  const events = [];
  if (duel.winner || duel.phase !== 'player') return events;
  duel.phase = 'ai';
  creatureVolley(duel, 'player', events);
  if (duel.winner) return events;

  beginTurn(duel, 'foe', events);
  if (duel.winner) return events;
  // Execute the telegraphed intent first — exactly what the plate promised.
  const intent = duel.intent;
  if (intent && intent.cardId) {
    const idx = duel.foe.hand.indexOf(intent.cardId);
    if (idx >= 0) {
      const card = cardById[intent.cardId];
      let lane = intent.lane;
      if (card.type === 'creature' && (lane < 0 || duel.foe.lanes[lane])) lane = bestLaneFor(duel, card);
      const target = card.effect === 'damage' ? { kind: 'hero' } : null;
      const played = playCard(duel, 'foe', idx, lane, target);
      events.push(...played.events);
    }
  }
  if (!duel.winner) {
    for (const step of planExtraPlays(duel, duel.foe.energy, duel.foe.hand)) {
      if (duel.winner) break;
      const idx = duel.foe.hand.indexOf(step.cardId);
      if (idx < 0) continue;
      const card = cardById[step.cardId];
      let lane = step.lane;
      if (card.type === 'creature' && (lane < 0 || duel.foe.lanes[lane])) lane = bestLaneFor(duel, card);
      const target = card.effect === 'damage' ? { kind: 'hero' } : null;
      const played = playCard(duel, 'foe', idx, lane, target);
      events.push(...played.events);
    }
  }
  if (duel.winner) return events;
  creatureVolley(duel, 'foe', events);
  if (duel.winner) return events;

  duel.round += 1;
  duel.stats.turns = duel.round;
  duel.intent = chooseIntent(duel);
  beginTurn(duel, 'player', events);
  duel.phase = duel.winner ? 'over' : 'player';
  log(duel, `Round ${duel.round} — ${duel.intent.label.toLowerCase()}.`);
  return events;
}
