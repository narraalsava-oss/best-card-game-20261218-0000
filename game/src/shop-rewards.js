// Between duels: pick 1 of 3 reward cards, then spend gold in the lantern
// shop on relics, a heal, or removing a weak card from the deck.

import { CARDS, RELICS, cardById } from './cards-catalog.js';
import { shuffleWith } from './seeded-random.js';

export function rollRewardChoices(rng, ownedDeck) {
  // Bias toward rarer cards the player does not already run three copies of.
  const pool = CARDS.filter((c) => ownedDeck.filter((id) => id === c.id).length < 3);
  const weighted = [];
  for (const card of pool) {
    const weight = card.rarity === 'legendary' ? 1 : card.rarity === 'epic' ? 2 : card.rarity === 'rare' ? 3 : 4;
    for (let i = 0; i < weight; i++) weighted.push(card.id);
  }
  const picks = [];
  const shuffled = shuffleWith(rng, weighted);
  for (const id of shuffled) {
    if (!picks.includes(id)) picks.push(id);
    if (picks.length === 3) break;
  }
  return picks;
}

export function rollShopStock(rng, ownedRelics) {
  const available = RELICS.filter((r) => !ownedRelics.includes(r.id));
  return shuffleWith(rng, available).slice(0, 3).map((r) => r.id);
}

export const HEAL_PRICE = 40;
export const HEAL_AMOUNT = 10;
export const REMOVE_PRICE = 50;
export const CARD_PRICE = { common: 45, rare: 70, epic: 110, legendary: 160 };

export function winGold(rivalIndex, relics) {
  return 60 + rivalIndex * 25 + (relics.includes('silk-purse') ? 25 : 0);
}

export function winCrowns(duel) {
  const chainBonusCrowns = duel.relics.includes('crown-of-suits') ? duel.stats.bestChain : 0;
  return 100 + duel.stats.damageDealt * 2 + duel.stats.bestChain * 15 + chainBonusCrowns;
}

export function deckSuitCounts(deckIds) {
  const counts = { ember: 0, tide: 0, thorn: 0, star: 0 };
  for (const id of deckIds) counts[cardById[id].suit] += 1;
  return counts;
}
