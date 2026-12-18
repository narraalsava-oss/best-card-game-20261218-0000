// The Chain: cards combine in more than one way. A chain grows when each new
// card either matches the previous card's suit OR costs exactly one more than
// it (a rising staircase). Every link past the first multiplies this turn's
// creature attacks and spell damage, so sequencing a hand is the core puzzle.

export function chainLinks(played) {
  // played: card definitions in the order they were played this turn.
  if (!played.length) return 0;
  let links = 1;
  for (let i = 1; i < played.length; i++) {
    const prev = played[i - 1];
    const cur = played[i];
    if (cur.suit === prev.suit || cur.cost === prev.cost + 1) links += 1;
    else links = 1; // a broken sequence restarts the chain at this card
  }
  return links;
}

export function chainMultiplier(links, relicBonus = 0) {
  if (links <= 1) return 1;
  return 1 + 0.25 * (links - 1) + relicBonus * (links - 1);
}

export function chainDamage(base, links, relicBonus = 0) {
  return Math.max(base, Math.round(base * chainMultiplier(links, relicBonus)));
}

// Would playing `card` next extend the chain? Drives the green "CHAIN!" glow
// on hand cards so the combo rule is readable at a glance.
export function extendsChain(played, card) {
  if (!played.length) return false;
  const prev = played[played.length - 1];
  return card.suit === prev.suit || card.cost === prev.cost + 1;
}

export function chainLabel(links, relicBonus = 0) {
  if (links <= 1) return 'CHAIN x1';
  return `CHAIN x${links} · DMG x${chainMultiplier(links, relicBonus).toFixed(2).replace(/0$/, '')}`;
}
