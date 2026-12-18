// Mouse and keyboard input. Hitboxes are whatever the renderer drew this
// frame, so what you see is exactly what you can click. Keys: 1-8 select a
// hand card, Enter/Space ends the turn, Esc backs out, M mutes.

import { S, hitAt } from './game-state.js';

export function attachInput(canvas, toGameCoords) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(event);
    S.mouse = { x, y };
    const hit = hitAt(x, y);
    S.hover = hit ? { action: hit.action, data: hit.data } : null;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('mousedown', (event) => {
    const { x, y } = toGameCoords(event);
    const hit = hitAt(x, y);
    if (hit && S.actions[hit.action]) {
      S.actions[hit.action](hit.data);
    } else if (S.actions.emptyClick) {
      S.actions.emptyClick(x, y);
    }
  });

  canvas.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    const { x, y } = toGameCoords(touch);
    const hit = hitAt(x, y);
    if (hit && S.actions[hit.action]) {
      event.preventDefault();
      S.actions[hit.action](hit.data);
    }
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key >= '1' && key <= '8') {
      if (S.actions.selectHand) S.actions.selectHand(Number(key) - 1);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (S.actions.confirm) S.actions.confirm();
    } else if (key === 'Escape') {
      if (S.actions.back) S.actions.back();
    } else if (key === 'm' || key === 'M') {
      if (S.actions.mute) S.actions.mute();
    }
  });
}
