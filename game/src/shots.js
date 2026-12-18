// Deterministic screenshot scenes (?shot=cover|title|shop|result). Each one
// stages a real game state through the same engine structures and renderers
// as live play — a peak duel, the title, the shop, and victory beside defeat —
// then freezes the clock so the frame is reproducible.

import { S } from './game-state.js';
import { STARTER_DECK, cardById } from './cards-catalog.js';
import { RIVALS } from './campaign-ladder.js';
import { createDuel } from './duel-engine.js';
import { burst, floater } from './animations.js';

function stageCampaign(overrides = {}) {
  S.campaign = {
    rivalIndex: 3, deck: STARTER_DECK.slice(), relics: [], gold: 185, crowns: 1240, hp: 30,
    ...overrides,
  };
  return S.campaign;
}

function placeCreature(duel, side, lane, cardId, hp, statuses = {}) {
  const card = cardById[cardId];
  duel[side].lanes[lane] = {
    uid: 900 + lane + (side === 'foe' ? 10 : 0), cardId, atk: card.atk, hp,
    maxHp: card.hp, effect: card.effect, amount: card.amount,
    statuses: { burn: 0, soak: 0, thorn: 0, starlight: 0, ...statuses }, bornRound: duel.round - 1,
  };
}

// Cover: mid-duel peak — intent telegraphed, both hands visible, three lanes
// contested, chain lit, statuses ticking, damage numeral frozen mid-burst.
export function stageCoverShot() {
  stageCampaign({ relics: ['brass-lantern', 'ember-heart', 'star-compass', 'paper-crane'] });
  const duel = createDuel({
    deckIds: STARTER_DECK, relics: S.campaign.relics, rival: RIVALS[3], playerHp: 30, seed: 20261218,
  });
  duel.round = 6;
  duel.stats = { damageDealt: 34, bestChain: 3, turns: 6, cardsPlayed: 11 };
  duel.player.hp = 23;
  duel.player.block = 6;
  duel.player.energy = 2;
  duel.player.maxEnergy = 3;
  duel.player.hand = ['ember-lance', 'tide-crab', 'thorn-stag', 'star-bolt', 'tide-mend'];
  duel.player.deck = STARTER_DECK.slice(0, 7);
  duel.player.discard = STARTER_DECK.slice(7, 13);
  duel.player.played = [cardById['ember-fox'], cardById['ember-hound'], cardById['ember-dancer']];
  duel.foe.hp = 19;
  duel.foe.block = 4;
  duel.foe.hand = ['star-owl', 'star-knight', 'tide-leviathan', 'star-moth', 'star-aegis'];
  duel.intent = { cardId: 'tide-leviathan', lane: -1, label: 'NEXT: The Drowned Bell · 8 DMG TO YOU' };
  placeCreature(duel, 'foe', 0, 'tide-turtle', 5);
  placeCreature(duel, 'foe', 1, 'ember-phoenix', 3, { burn: 2 });
  placeCreature(duel, 'foe', 2, 'star-unicorn', 6, { soak: 1 });
  placeCreature(duel, 'player', 0, 'thorn-witch', 4);
  placeCreature(duel, 'player', 1, 'ember-dancer', 3, { starlight: 1 });
  placeCreature(duel, 'player', 2, 'star-knight', 4);
  duel.log = [
    'Seralune plays Eclipse Unicorn.',
    'You play Ash Hound — chain grows!',
    'Pyre Dancer strikes for 6 (CHAIN x3).',
    'Round 6 — counter the Bell: block or taunt!',
  ];
  S.duel = duel;
  S.selected = 0;
  S.screen = 'duel';
  burst(640, 232, '#ffb347', 26, 260, 99);
  burst(640, 232, '#ff7a6a', 16, 190, 100);
  S.particles.forEach((p) => { p.life = p.ttl * 0.35; p.x += p.vx * 0.16; p.y += p.vy * 0.16; });
  floater(640, 188, '-9', '#ff5a4e', 46);
  floater(430, 356, 'CHAIN x3!', '#7dff8a', 30);
  S.floaters.forEach((f) => { f.born = S.time - 0.28; });
  S.message = 'Flame Lance selected — pick a target!';
  S.messageUntil = S.time + 99;
}

export function stageTitleShot() {
  S.profile = { wins: 7, losses: 3, bestChain: 5, crowns: 2840, rivalsBeaten: 3, duels: 10 };
  S.screen = 'title';
}

export function stageShopShot() {
  stageCampaign({
    rivalIndex: 2, gold: 214, crowns: 860, hp: 24,
    deck: [...STARTER_DECK, 'ember-phoenix', 'tide-serpent', 'star-unicorn'],
    relics: ['paper-crane', 'ember-heart', 'silk-purse'],
  });
  S.shop = { relics: ['brass-lantern', 'star-compass', 'crown-of-suits'], bought: [], healed: false, removed: false };
  S.screen = 'shop';
}

export function stageResultShot() {
  stageCampaign({ rivalIndex: 4, crowns: 1557, gold: 270 });
  S.resultStats = { turns: 7, damage: 46, bestChain: 4, goldEarned: 85, crownsEarned: 317 };
  S.resultRival = RIVALS[3];
  S.defeatStats = { turns: 6, damage: 31, bestChain: 3 };
  S.defeatRival = RIVALS[4];
  S.screen = 'result';
  const colors = ['#ffd76a', '#ff7a6a', '#8fd8ff', '#b7ec9a', '#d98cff'];
  colors.forEach((color, i) => burst(180 + i * 150, 150 + (i % 2) * 90, color, 22, 240, 500 + i));
  S.particles.forEach((p) => { p.life = p.ttl * 0.3; p.x += p.vx * 0.18; p.y += p.vy * 0.18; });
}

export function stageShot(name) {
  S.time = 3.2;
  S.frozen = true;
  S.particles = [];
  S.floaters = [];
  S.tweens = [];
  if (name === 'cover' || name === 'duel') stageCoverShot();
  else if (name === 'title') stageTitleShot();
  else if (name === 'shop') stageShopShot();
  else if (name === 'result') stageResultShot();
  else return false;
  return true;
}
