// Feel: dealt hands with weight, cards that slide/flip/snap, damage numerals
// that pop, particle bursts and a screen shake when a big hit lands. All
// effects are time-based so screenshot scenes can freeze one rich frame.

import { S, easeOut, easeBack } from './game-state.js';
import { mulberry32 } from './seeded-random.js';

export function burst(x, y, color, count = 18, speed = 220, seed = null) {
  const rng = seed === null ? Math.random : mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const v = speed * (0.3 + rng() * 0.9);
    S.particles.push({
      x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 60,
      life: 0, ttl: 0.5 + rng() * 0.6, size: 2 + rng() * 4, color,
    });
  }
}

export function floater(x, y, text, color = '#ffffff', size = 34) {
  S.floaters.push({ x, y, text, color, size, born: S.time });
}

export function shakeScreen(amount = 6) {
  S.shake = Math.max(S.shake, amount);
}

// A card travelling from a deck/hand point to its lane, flipping as it goes.
export function cardFlight(cardId, fromX, fromY, toX, toY, dur = 0.45) {
  S.tweens.push({ kind: 'flight', cardId, fromX, fromY, toX, toY, born: S.time, dur });
}

export function dealHandAnimation(count, deckX, deckY, handY) {
  for (let i = 0; i < count; i++) {
    S.tweens.push({
      kind: 'deal', index: i, fromX: deckX, fromY: deckY,
      toX: 640 + (i - (count - 1) / 2) * 152, toY: handY,
      born: S.time + i * 0.09, dur: 0.4,
    });
  }
}

export function updateEffects(dt) {
  for (const p of S.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    p.vx *= 0.98;
  }
  S.particles = S.particles.filter((p) => p.life < p.ttl);
  S.floaters = S.floaters.filter((f) => S.time - f.born < 1.15);
  S.tweens = S.tweens.filter((t) => S.time - t.born < t.dur + 0.05);
  S.shake = Math.max(0, S.shake - dt * 26);
}

export function drawParticles(ctx) {
  for (const p of S.particles) {
    const t = 1 - p.life / p.ttl;
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.6);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + t * 0.7), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawFloaters(ctx) {
  for (const f of S.floaters) {
    const age = S.time - f.born;
    const pop = easeBack(Math.min(1, age / 0.22));
    const y = f.y - easeOut(Math.min(1, age / 1.1)) * 56;
    ctx.save();
    ctx.globalAlpha = age > 0.8 ? Math.max(0, 1 - (age - 0.8) / 0.35) : 1;
    ctx.font = `900 ${Math.round(f.size * pop)}px Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(20,8,4,0.85)';
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
    ctx.restore();
  }
}

// Progress 0..1 of a tween with easing, for the renderers.
export function tweenProgress(tween) {
  const raw = (S.time - tween.born) / tween.dur;
  return Math.max(0, Math.min(1, raw));
}
