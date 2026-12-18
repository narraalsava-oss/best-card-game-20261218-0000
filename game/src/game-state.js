// One shared mutable state object every module reads: current screen, the live
// duel, campaign progress, animation queues and the hitboxes the renderer
// registered this frame (input hit-tests against exactly what was drawn).

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const S = {
  screen: 'title', // title | collection | howto | duel | reward | shop | victory | defeat | result
  time: 0,
  frozen: false, // screenshot scenes freeze the clock for a deterministic frame
  seed: 20261218,
  profile: null, // save-profile shape: wins, losses, bestChain, crowns, unlocked
  campaign: null, // { rivalIndex, deck: [ids], relics: [ids], gold, crowns, hp }
  duel: null, // duel-engine shape
  reward: null, // shop-rewards shape
  shop: null,
  selected: -1, // selected hand index in a duel
  hover: null, // { kind, index } under the mouse, for lift/glow
  message: '',
  messageUntil: 0,
  hits: [], // { x, y, w, h, action, data } rebuilt every rendered frame
  particles: [],
  floaters: [], // rising damage / heal numerals
  tweens: [], // card slide/flip/snap animations
  shake: 0,
  muted: false,
  actions: {}, // wired by main.js; input-controls calls into here
};

export function addHit(x, y, w, h, action, data = null) {
  S.hits.push({ x, y, w, h, action, data });
}

export function hitAt(x, y) {
  for (let i = S.hits.length - 1; i >= 0; i--) {
    const h = S.hits[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function say(text, seconds = 2.4) {
  S.message = text;
  S.messageUntil = S.time + seconds;
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
