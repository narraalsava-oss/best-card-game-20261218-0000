// HUD furniture: gilt plates, buttons, HP bars, energy orbs, the rival intent
// plate, chain meter, relic shelf and deck/discard piles. Everything the
// player must read at a glance lives here, labelled in English with numerals.

import { S, addHit } from './game-state.js';
import { roundRectPath, fitFont, drawCardBack } from './render-cards.js';
import { RELICS, relicById } from './cards-catalog.js';

export const RELIC_GLYPHS = {
  lantern: '◉', abacus: '≣', heart: '♥', pearl: '○', crown: '♛', compass: '✧',
  purse: '◐', fan: '≋', teapot: '♨', die: '⚄', crane: '✈',
};

export function drawPlate(ctx, x, y, w, h, fill = 'rgba(26,14,38,0.88)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = fill;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,215,106,0.75)';
  roundRectPath(ctx, x + 1, y + 1, w - 2, h - 2, 13);
  ctx.stroke();
  ctx.restore();
}

export function drawButton(ctx, x, y, w, h, label, action, data = null, opts = {}) {
  const hovered = S.hover && S.hover.action === action && S.hover.data === data;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = hovered ? 2 : 4;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) { grad.addColorStop(0, '#ffb347'); grad.addColorStop(1, '#e8491d'); }
  else if (opts.disabled) { grad.addColorStop(0, '#5a5266'); grad.addColorStop(1, '#3a3444'); }
  else { grad.addColorStop(0, '#5c2e7d'); grad.addColorStop(1, '#341554'); }
  ctx.fillStyle = grad;
  roundRectPath(ctx, x, y + (hovered ? 2 : 0), w, h, 13);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = opts.primary ? '#ffe97a' : 'rgba(255,215,106,0.8)';
  roundRectPath(ctx, x + 1, y + (hovered ? 2 : 0) + 1, w - 2, h - 2, 12);
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#b8b0c4' : '#fff7e0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFont(ctx, label, w - 22, opts.fontSize || 21, 900, 'Verdana, sans-serif');
  ctx.fillText(label, x + w / 2, y + h / 2 + (hovered ? 2 : 0) + 1);
  ctx.restore();
  if (!opts.disabled) addHit(x, y, w, h, action, data);
}

export function drawHpBar(ctx, x, y, w, hp, maxHp, label = 'HP') {
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRectPath(ctx, x, y, w, 26, 13);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, frac > 0.35 ? '#e83a4a' : '#ff7a3a');
  grad.addColorStop(1, frac > 0.35 ? '#ff7a6a' : '#ffb347');
  ctx.fillStyle = grad;
  if (frac > 0) {
    roundRectPath(ctx, x + 2, y + 2, Math.max(22, (w - 4) * frac), 22, 11);
    ctx.fill();
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,215,106,0.85)';
  roundRectPath(ctx, x, y, w, 26, 13);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(60,8,12,0.85)';
  const text = `♥ ${label} ${Math.max(0, hp)} / ${maxHp}`;
  ctx.strokeText(text, x + w / 2, y + 14);
  ctx.fillText(text, x + w / 2, y + 14);
  ctx.restore();
}

export function drawEnergyOrbs(ctx, cx, cy, energy, maxEnergy) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < maxEnergy; i++) {
    const x = cx + (i - (maxEnergy - 1) / 2) * 52;
    const lit = i < energy;
    const glow = ctx.createRadialGradient(x, cy, 2, x, cy, 30);
    glow.addColorStop(0, lit ? 'rgba(140,220,255,0.95)' : 'rgba(90,90,120,0.25)');
    glow.addColorStop(1, 'rgba(60,160,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, cy, 30, 0, Math.PI * 2); ctx.fill();
    const grad = ctx.createRadialGradient(x - 7, cy - 8, 3, x, cy, 22);
    if (lit) { grad.addColorStop(0, '#eaf9ff'); grad.addColorStop(0.5, '#4db8ff'); grad.addColorStop(1, '#1256b8'); }
    else { grad.addColorStop(0, '#6a6a80'); grad.addColorStop(1, '#33334a'); }
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, cy, 21, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = lit ? '#dff4ff' : 'rgba(200,200,220,0.5)';
    ctx.stroke();
    ctx.fillStyle = lit ? '#ffffff' : '#9a9ab0';
    ctx.font = '900 19px Verdana, sans-serif';
    ctx.fillText('◆', x, cy + 1);
  }
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '900 15px Verdana, sans-serif';
  ctx.fillText(`ENERGY ${energy}/${maxEnergy}`, cx, cy + 40);
  ctx.restore();
}

export function drawChip(ctx, x, y, text, color) {
  ctx.save();
  ctx.font = '900 14px Verdana, sans-serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = color;
  roundRectPath(ctx, x, y, w, 26, 13);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  roundRectPath(ctx, x, y, w, 26, 13);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 14);
  ctx.restore();
  return w;
}

// The telegraphed rival intent: what it will play next, big enough to plan on.
export function drawIntentPlate(ctx, x, y, w, h, intent, pulse = 0) {
  ctx.save();
  const danger = intent && intent.label.includes('DMG TO YOU');
  drawPlate(ctx, x, y, w, h, danger ? 'rgba(74,14,20,0.92)' : 'rgba(26,14,38,0.9)');
  ctx.fillStyle = danger ? '#ffb0a0' : '#ffd76a';
  ctx.font = '900 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(danger ? '⚠ RIVAL INTENT — COUNTER IT!' : 'RIVAL INTENT — READ & COUNTER', x + w / 2, y + 16);
  ctx.fillStyle = '#ffffff';
  const label = intent ? intent.label : 'NEXT: —';
  fitFont(ctx, label, w - 28, 24 + Math.sin(pulse * 4) * 0.6, 900, 'Verdana, sans-serif');
  ctx.fillText(label, x + w / 2, y + h - 20);
  ctx.restore();
}

// Chain meter: links as connected lantern beads, multiplier in huge type.
export function drawChainMeter(ctx, x, y, w, links, multiplier) {
  ctx.save();
  drawPlate(ctx, x, y, w, 92);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 14px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('COMBO CHAIN', x + w / 2, y + 18);
  const beads = Math.max(5, links);
  for (let i = 0; i < beads; i++) {
    const bx = x + w / 2 + (i - (beads - 1) / 2) * 34;
    const lit = i < links;
    if (i > 0) {
      ctx.strokeStyle = lit ? '#7dff8a' : 'rgba(200,190,220,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx - 34 + 11, y + 46); ctx.lineTo(bx - 11, y + 46); ctx.stroke();
    }
    const grad = ctx.createRadialGradient(bx - 4, y + 40, 2, bx, y + 46, 14);
    if (lit) { grad.addColorStop(0, '#fff6c8'); grad.addColorStop(1, '#ff9a2e'); }
    else { grad.addColorStop(0, '#5a5266'); grad.addColorStop(1, '#332c40'); }
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(bx, y + 46, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = lit ? '#ffe97a' : 'rgba(200,190,220,0.4)';
    ctx.stroke();
  }
  ctx.fillStyle = links > 1 ? '#7dff8a' : '#e8def8';
  ctx.font = '900 21px Verdana, sans-serif';
  ctx.fillText(links > 1 ? `CHAIN x${links} · DAMAGE x${multiplier.toFixed(2).replace(/0$/, '')}` : 'CHAIN x1 · MATCH SUIT OR +1 COST', x + w / 2, y + 76);
  ctx.restore();
}

// Relic shelf: owned relics lit, empty slots dim, count always visible.
export function drawRelicShelf(ctx, x, y, w, ownedIds) {
  ctx.save();
  drawPlate(ctx, x, y, w, 108);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '900 14px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`RELIC SHELF · ${ownedIds.length}/12`, x + w / 2, y + 17);
  const cols = 6;
  const cell = Math.min(44, (w - 24) / cols);
  RELICS.forEach((relic, i) => {
    const cx = x + w / 2 + ((i % cols) - (cols - 1) / 2) * cell;
    const cy = y + 46 + Math.floor(i / cols) * (cell + 4);
    const owned = ownedIds.includes(relic.id);
    ctx.fillStyle = owned ? '#6b3fa0' : 'rgba(70,60,90,0.45)';
    roundRectPath(ctx, cx - cell / 2 + 3, cy - cell / 2 + 3, cell - 6, cell - 6, 9);
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = owned ? '#ffd76a' : 'rgba(200,190,220,0.35)';
    roundRectPath(ctx, cx - cell / 2 + 3, cy - cell / 2 + 3, cell - 6, cell - 6, 9);
    ctx.stroke();
    ctx.fillStyle = owned ? '#ffe97a' : 'rgba(200,190,220,0.5)';
    ctx.font = `${Math.round(cell * 0.52)}px Verdana, sans-serif`;
    ctx.fillText(RELIC_GLYPHS[relic.icon] || '✦', cx, cy + 2);
  });
  ctx.restore();
}

export function drawPile(ctx, x, y, label, count, faceUpCard = null) {
  ctx.save();
  if (count > 0 && !faceUpCard) {
    drawCardBack(ctx, x + 4, y - 4, 62, 87);
    drawCardBack(ctx, x, y, 62, 87);
  } else {
    ctx.fillStyle = 'rgba(20,12,34,0.7)';
    roundRectPath(ctx, x, y, 62, 87, 9);
    ctx.fill();
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,215,106,0.55)';
    roundRectPath(ctx, x, y, 62, 87, 9);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#1d6fd8';
  ctx.beginPath(); ctx.arc(x + 62, y + 87, 17, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(count), x + 62, y + 88);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '900 13px Verdana, sans-serif';
  ctx.fillText(label, x + 31, y + 108);
  ctx.restore();
}

export function relicName(id) {
  return relicById[id] ? relicById[id].name : id;
}
