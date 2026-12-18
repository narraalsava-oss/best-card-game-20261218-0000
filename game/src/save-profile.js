// The player's lantern-keeper profile, kept in localStorage between visits:
// lifetime wins, best chain, crowns banked and rivals beaten.

const KEY = 'lanternfall-profile-v1';

export function freshProfile() {
  return { wins: 0, losses: 0, bestChain: 1, crowns: 0, rivalsBeaten: 0, duels: 0 };
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProfile();
    return { ...freshProfile(), ...JSON.parse(raw) };
  } catch {
    return freshProfile();
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Private mode or a full store: the game simply plays unsaved.
  }
}

export function recordResult(profile, duel, won) {
  profile.duels += 1;
  if (won) profile.wins += 1; else profile.losses += 1;
  profile.bestChain = Math.max(profile.bestChain, duel.stats.bestChain);
  saveProfile(profile);
  return profile;
}
