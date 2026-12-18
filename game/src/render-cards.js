// Card rendering: big legible faces (cost orb top-left, suit icon top-right,
// huge ATK/HP badges), rarity trim, procedural art windows with a silhouette
// per creature kind, patterned backs, and rival portraits. Suits read by
// colour + shape + icon at thumbnail size, never by text alone.

import { SUITS, RARITIES } from './cards-catalog.js';
import { hashString, mulberry32 } from './seeded-random.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fitFont(ctx, text, maxWidth, startSize, weight = 700, family = 'Georgia, serif') {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 9) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

// The four suit glyphs: flame triangle, wave drop, leaf, diamond star.
export function drawSuitIcon(ctx, suitKey, cx, cy, size, color = null) {
  const suit = SUITS[suitKey];
  const s = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color || suit.soft;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.beginPath();
  if (suit.shape === 'flame') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, -s * 0.25, s * 0.7, s * 0.55, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.55, -s * 0.85, -s * 0.25, 0, -s);
  } else if (suit.shape === 'drop') {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, s * 0.1, s * 0.75, s * 0.8, 0, s);
    ctx.bezierCurveTo(-s * 0.75, s * 0.8, -s * 0.8, s * 0.1, 0, -s);
  } else if (suit.shape === 'leaf') {
    ctx.moveTo(-s * 0.8, s * 0.8);
    ctx.bezierCurveTo(-s * 0.8, -s * 0.5, s * 0.2, -s, s * 0.85, -s * 0.85);
    ctx.bezierCurveTo(s * 0.8, s * 0.4, s * 0.1, s * 0.85, -s * 0.8, s * 0.8);
  } else {
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.22, -s * 0.22, s, 0);
    ctx.quadraticCurveTo(s * 0.22, s * 0.22, 0, s);
    ctx.quadraticCurveTo(-s * 0.22, s * 0.22, -s, 0);
    ctx.quadraticCurveTo(-s * 0.22, -s * 0.22, 0, -s);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (suit.shape === 'leaf') {
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.65, s * 0.65);
    ctx.quadraticCurveTo(0, 0, s * 0.7, -s * 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSilhouette(ctx, kind, cx, cy, w, h, color, rim) {
  const u = Math.min(w, h) / 100;
  ctx.save();
  ctx.translate(cx, cy);
  const body = (dx, dy, fill) => {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.fillStyle = fill;
    drawKindShape(ctx, kind, u);
    ctx.restore();
  };
  body(2.5 * u, -2 * u, rim); // rim light offset
  body(0, 0, color);
  // Glowing eyes for living kinds.
  const eyed = ['fox', 'hound', 'imp', 'bird', 'dragon', 'crab', 'eel', 'turtle', 'serpent', 'whale', 'sprite', 'boar', 'stag', 'witch', 'moth', 'owl', 'knight', 'oracle', 'unicorn', 'dryad', 'queen', 'dancer'];
  if (eyed.includes(kind)) {
    ctx.fillStyle = '#ffe9a8';
    const ey = kind === 'owl' || kind === 'moth' ? -14 * u : -8 * u;
    for (const ex of [-9 * u, 9 * u]) {
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}
function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

// One charming silhouette per kind, built from ellipses and polygons.
function drawKindShape(ctx, kind, u) {
  const E = (x, y, rx, ry, r) => ellipse(ctx, x * u, y * u, rx * u, ry * u, r || 0);
  const P = (pts) => poly(ctx, pts.map(([x, y]) => [x * u, y * u]));
  switch (kind) {
    case 'fox': case 'hound': case 'boar':
      E(0, 14, 30, 20); E(24, -6, 16, 14); P([[12, -16], [16, -38], [24, -18]]); P([[26, -18], [34, -38], [38, -14]]);
      P([[-28, 8], [-52, -14], [-44, 16], [-26, 24]]); E(-16, 34, 7, 12); E(16, 34, 7, 12);
      if (kind === 'boar') { P([[34, 2], [48, -6], [40, 10]]); E(0, -2, 26, 16); }
      break;
    case 'imp': case 'sprite': case 'dancer': case 'witch': case 'oracle': case 'queen': case 'dryad':
      E(0, -16, 15, 17); P([[-16, 2], [16, 2], [26, 44], [-26, 44]]);
      P([[-14, 6], [-40, -16], [-30, 16]]); P([[14, 6], [40, -20], [30, 16]]);
      if (kind === 'imp' || kind === 'sprite') { P([[-12, -26], [-24, -46], [-2, -32]]); P([[12, -26], [24, -46], [2, -32]]); }
      if (kind === 'witch') { P([[-26, -24], [26, -24], [4, -58]]); }
      if (kind === 'queen') { P([[-16, -28], [-10, -48], [0, -34], [10, -48], [16, -28]]); }
      if (kind === 'dryad') { P([[-10, -28], [-34, -54], [-20, -30]]); P([[10, -28], [34, -54], [20, -30]]); E(-30, -48, 13, 10); E(30, -48, 13, 10); E(0, -44, 15, 11); }
      if (kind === 'dancer') { P([[-26, 44], [0, 10], [30, 44], [8, 50]]); }
      break;
    case 'bird': case 'moth': case 'owl':
      E(0, 6, 18, 26);
      P([[-12, -6], [-56, -34], [-44, 8], [-14, 18]]);
      P([[12, -6], [56, -34], [44, 8], [14, 18]]);
      E(0, -24, 14, 13); P([[-5, -16], [5, -16], [0, -4]]);
      if (kind === 'moth') { ctx.lineWidth = 4 * u; ctx.strokeStyle = ctx.fillStyle; ctx.beginPath(); ctx.moveTo(-6 * u, -34 * u); ctx.quadraticCurveTo(-22 * u, -52 * u, -30 * u, -44 * u); ctx.moveTo(6 * u, -34 * u); ctx.quadraticCurveTo(22 * u, -52 * u, 30 * u, -44 * u); ctx.stroke(); }
      break;
    case 'dragon': case 'unicorn': case 'stag':
      if (kind === 'dragon') {
        P([[-6, -8], [-58, -52], [-40, -6], [-52, 14], [-12, 12]]); // great wing
        P([[8, -14], [44, -56], [34, -12], [48, 2], [14, 6]]);
        E(-2, 16, 30, 18); E(30, -12, 16, 13); P([[40, -18], [58, -10], [42, -2]]);
        P([[20, -22], [14, -44], [30, -28]]); P([[-28, 16], [-62, 34], [-34, 34]]);
        E(-16, 36, 7, 12); E(16, 36, 7, 12);
        break;
      }
      E(-4, 14, 34, 20); E(28, -14, 15, 13); P([[16, -2], [30, -34], [40, -6]]);
      P([[-34, 10], [-58, -8], [-50, 22], [-30, 26]]);
      P([[-10, -2], [-44, -40], [-16, -34], [6, -14]]);
      E(-20, 36, 7, 12); E(18, 36, 7, 12);
      if (kind === 'unicorn') P([[34, -26], [52, -48], [40, -18]]);
      if (kind === 'stag') { P([[20, -26], [6, -52], [18, -30]]); P([[34, -26], [44, -54], [38, -28]]); }
      break;
    case 'crab':
      E(0, 12, 30, 20); E(-42, -12, 16, 13, -0.5); E(42, -12, 16, 13, 0.5);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P([[s * 24, 22 + i * 4], [s * 52, 34 + i * 8], [s * 26, 32 + i * 4]]);
      break;
    case 'eel': case 'serpent':
      ctx.lineWidth = 17 * u; ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath(); ctx.moveTo(-46 * u, 30 * u);
      ctx.bezierCurveTo(-20 * u, -26 * u, 16 * u, 34 * u, 34 * u, -18 * u); ctx.stroke();
      E(38, -22, 15, 12, -0.4); P([[28, -30], [20, -50], [40, -36]]);
      break;
    case 'turtle':
      E(0, 12, 40, 26); E(44, 2, 12, 11); E(-30, 34, 12, 8); E(28, 34, 12, 8);
      break;
    case 'whale':
      E(-2, 4, 46, 24); P([[-42, 0], [-64, -26], [-60, 14], [-40, 18]]);
      P([[6, 22], [24, 44], [30, 18]]); E(30, -16, 8, 6);
      break;
    case 'tree':
      P([[-10, 48], [-6, -6], [6, -6], [10, 48]]);
      E(0, -26, 34, 26); E(-30, -10, 22, 18); E(30, -10, 22, 18);
      P([[-6, 0], [-42, -22], [-34, -30], [-2, -12]]); P([[6, 0], [42, -22], [34, -30], [2, -12]]);
      break;
    case 'knight':
      E(0, -24, 15, 17); P([[-4, -44], [20, -56], [8, -34]]);
      P([[-18, -6], [18, -6], [22, 46], [-22, 46]]);
      P([[18, -2], [44, 12], [44, 40], [20, 30]]);
      break;
    case 'lance':
      P([[34, -52], [44, -30], [-20, 34], [-30, 24]]); P([[-24, 30], [-44, 50], [-14, 42]]);
      E(0, 0, 13, 13);
      break;
    case 'ward':
      P([[0, -48], [36, -34], [36, 8], [0, 48], [-36, 8], [-36, -34]]);
      E(0, -4, 14, 14);
      break;
    case 'rain': case 'nova': case 'bolt':
      if (kind === 'bolt') P([[8, -52], [-22, 6], [-2, 6], [-12, 52], [26, -10], [4, -10]]);
      else if (kind === 'nova') { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; P([[Math.cos(a - 0.16) * 14, Math.sin(a - 0.16) * 14], [Math.cos(a) * 52, Math.sin(a) * 52], [Math.cos(a + 0.16) * 14, Math.sin(a + 0.16) * 14]]); } E(0, 0, 16, 16); }
      else { for (const [x, y] of [[-30, -30], [0, -44], [30, -30], [-16, 2], [16, 2], [0, 30]]) { P([[x, y - 16], [x + 9, y + 8], [x - 9, y + 8]]); } }
      break;
    case 'wave':
      ctx.lineWidth = 13 * u; ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle;
      for (const y of [-24, 2, 28]) { ctx.beginPath(); ctx.moveTo(-50 * u, y * u); ctx.bezierCurveTo(-26 * u, (y - 22) * u, -8 * u, (y + 20) * u, 14 * u, y * u); ctx.bezierCurveTo(30 * u, (y - 16) * u, 42 * u, (y - 8) * u, 50 * u, y * u); ctx.stroke(); }
      break;
    case 'bell':
      P([[-26, 26], [-18, -22], [0, -40], [18, -22], [26, 26]]); E(0, 36, 10, 9); E(0, -46, 8, 8);
      break;
    case 'bloom':
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; E(Math.cos(a) * 24, Math.sin(a) * 24 - 8, 17, 11, a); }
      E(0, -8, 13, 13); P([[-4, 8], [4, 8], [2, 48], [-2, 48]]);
      break;
    case 'vine':
      ctx.lineWidth = 10 * u; ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath(); ctx.moveTo(-40 * u, 44 * u); ctx.bezierCurveTo(-44 * u, -10 * u, 30 * u, 26 * u, 26 * u, -34 * u); ctx.stroke();
      E(-26, 6, 15, 9, -0.6); E(14, -6, 15, 9, 0.6); E(28, -38, 12, 8, 0.4);
      break;
    default:
      E(0, 0, 28, 34);
  }
}

// Procedural art window: dusk sky, moon, layered hills, lanterns, silhouette.
export function drawCardArt(ctx, card, x, y, w, h) {
  const suit = SUITS[card.suit];
  const rng = mulberry32(hashString(card.id));
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, suit.deep);
  sky.addColorStop(0.62, suit.main);
  sky.addColorStop(1, suit.soft);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars / embers / motes.
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (let i = 0; i < 22; i++) {
    ctx.globalAlpha = 0.25 + rng() * 0.7;
    ctx.beginPath();
    ctx.arc(x + rng() * w, y + rng() * h * 0.7, 0.8 + rng() * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon disc behind the silhouette.
  const moonX = x + w * (0.3 + rng() * 0.4);
  const moonY = y + h * 0.34;
  const glow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, w * 0.55);
  glow.addColorStop(0, 'rgba(255,236,190,0.95)');
  glow.addColorStop(0.35, 'rgba(255,220,150,0.45)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath();
  ctx.arc(moonX, moonY, h * 0.21, 0, Math.PI * 2);
  ctx.fill();
  // Hills.
  for (const [base, alpha] of [[0.78, 0.45], [0.9, 0.75]]) {
    ctx.fillStyle = `rgba(16,8,24,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let i = 0; i <= 4; i++) {
      ctx.quadraticCurveTo(x + (w / 4) * (i - 0.5), y + h * (base - 0.14 - rng() * 0.08), x + (w / 4) * i, y + h * base);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }
  drawSilhouette(ctx, card.kind, x + w / 2, y + h * 0.54, w, h, 'rgba(18,8,26,0.94)', suit.soft);
  // Hanging lanterns in the corners.
  for (const lx of [x + w * 0.12, x + w * 0.88]) {
    ctx.strokeStyle = 'rgba(20,10,20,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y + h * 0.16); ctx.stroke();
    const lg = ctx.createRadialGradient(lx, y + h * 0.24, 1, lx, y + h * 0.24, h * 0.2);
    lg.addColorStop(0, 'rgba(255,214,130,0.95)');
    lg.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lx, y + h * 0.24, h * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(lx, y + h * 0.24, w * 0.045, h * 0.075, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.stroke();
}

function statBadge(ctx, cx, cy, r, value, kind) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.2, cx, cy, r);
  if (kind === 'atk') { grad.addColorStop(0, '#ffe1a8'); grad.addColorStop(1, '#d97a16'); }
  else if (kind === 'hp') { grad.addColorStop(0, '#ffc4c4'); grad.addColorStop(1, '#b81f2d'); }
  else { grad.addColorStop(0, '#bfe9ff'); grad.addColorStop(1, '#1d6fd8'); }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.strokeStyle = '#fff7e0';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(r * 1.25)}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(40,14,4,0.8)';
  ctx.strokeText(String(value), cx, cy + 1);
  ctx.fillText(String(value), cx, cy + 1);
  ctx.restore();
}

// Full card face. opts: { playable, chainGlow, selected, dim, atk, hp, cost }
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const rarity = RARITIES[card.rarity];
  const u = w / 150;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12 * u;
  ctx.shadowOffsetY = 5 * u;
  const frame = ctx.createLinearGradient(x, y, x, y + h);
  frame.addColorStop(0, suit.main);
  frame.addColorStop(0.5, suit.deep);
  frame.addColorStop(1, suit.deep);
  ctx.fillStyle = frame;
  roundRectPath(ctx, x, y, w, h, 13 * u);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = (card.rarity === 'legendary' ? 4.5 : 3) * u;
  ctx.strokeStyle = opts.selected ? '#ffe97a' : rarity.trim;
  roundRectPath(ctx, x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, 11 * u);
  ctx.stroke();
  // Inner parchment panel.
  ctx.fillStyle = '#fdf3dc';
  roundRectPath(ctx, x + 7 * u, y + 7 * u, w - 14 * u, h - 14 * u, 9 * u);
  ctx.fill();

  // Header: name between cost orb and suit icon.
  ctx.fillStyle = suit.deep;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFont(ctx, card.name, w - 62 * u, 17 * u, 800);
  ctx.fillText(card.name, x + w / 2 + 4 * u, y + 21 * u);

  drawCardArt(ctx, card, x + 11 * u, y + 34 * u, w - 22 * u, h * 0.44);

  // Type plate.
  const plateY = y + 34 * u + h * 0.44 + 5 * u;
  ctx.fillStyle = suit.main;
  roundRectPath(ctx, x + 11 * u, plateY, w - 22 * u, 19 * u, 6 * u);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.round(10.5 * u)}px Verdana, sans-serif`;
  ctx.fillText(`${suit.name.toUpperCase()} ${card.type.toUpperCase()} · ${rarity.name.toUpperCase()}`, x + w / 2, plateY + 10 * u);

  // Rules text, wrapped to two centred lines.
  ctx.fillStyle = '#3d2c18';
  ctx.font = `italic 600 ${Math.round(12.5 * u)}px Georgia, serif`;
  const words = card.text.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(trial).width > w - 30 * u && lines.length < 2) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, plateY + 34 * u + i * 15 * u));

  // Rarity gems.
  for (let i = 0; i < rarity.gems; i++) {
    const gx = x + w / 2 + (i - (rarity.gems - 1) / 2) * 13 * u;
    ctx.fillStyle = rarity.trim;
    ctx.beginPath();
    ctx.moveTo(gx, y + h - 20 * u);
    ctx.lineTo(gx + 5 * u, y + h - 13 * u);
    ctx.lineTo(gx, y + h - 6 * u);
    ctx.lineTo(gx - 5 * u, y + h - 13 * u);
    ctx.closePath();
    ctx.fill();
  }

  // Cost orb, top-left, overlapping the frame so a fan still reads.
  statBadge(ctx, x + 16 * u, y + 16 * u, 17 * u, opts.cost ?? card.cost, 'cost');
  // Suit icon medallion, top-right.
  ctx.fillStyle = suit.deep;
  ctx.beginPath();
  ctx.arc(x + w - 16 * u, y + 16 * u, 14 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2 * u;
  ctx.strokeStyle = rarity.trim;
  ctx.stroke();
  drawSuitIcon(ctx, card.suit, x + w - 16 * u, y + 16 * u, 19 * u);

  if (card.type === 'creature') {
    statBadge(ctx, x + 19 * u, y + h - 19 * u, 18 * u, opts.atk ?? card.atk, 'atk');
    statBadge(ctx, x + w - 19 * u, y + h - 19 * u, 18 * u, opts.hp ?? card.hp, 'hp');
    ctx.fillStyle = '#7a4a12';
    ctx.font = `900 ${Math.round(9 * u)}px Verdana, sans-serif`;
    ctx.fillText('ATK', x + 19 * u, y + h - 42 * u);
    ctx.fillStyle = '#8c1d28';
    ctx.fillText('HP', x + w - 19 * u, y + h - 42 * u);
  } else {
    ctx.fillStyle = suit.deep;
    ctx.font = `900 ${Math.round(11 * u)}px Verdana, sans-serif`;
    ctx.fillText('✦ SPELL ✦', x + w / 2, y + h - 34 * u);
  }

  if (opts.chainGlow) {
    ctx.lineWidth = 4 * u;
    ctx.strokeStyle = '#7dff8a';
    ctx.shadowColor = '#39e75f';
    ctx.shadowBlur = 16 * u;
    roundRectPath(ctx, x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, 11 * u);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#1d7a2e';
    roundRectPath(ctx, x + w / 2 - 34 * u, y - 11 * u, 68 * u, 20 * u, 9 * u);
    ctx.fill();
    ctx.fillStyle = '#eaffea';
    ctx.font = `900 ${Math.round(11 * u)}px Verdana, sans-serif`;
    ctx.fillText('CHAIN!', x + w / 2, y - 1 * u);
  } else if (opts.playable) {
    ctx.lineWidth = 3 * u;
    ctx.strokeStyle = 'rgba(255,233,122,0.95)';
    ctx.shadowColor = '#ffd76a';
    ctx.shadowBlur = 12 * u;
    roundRectPath(ctx, x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, 11 * u);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(14,10,26,0.52)';
    roundRectPath(ctx, x, y, w, h, 13 * u);
    ctx.fill();
  }
  ctx.restore();
}

// Patterned card back with the four-suit lantern emblem.
export function drawCardBack(ctx, x, y, w, h) {
  const u = w / 150;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 8 * u;
  ctx.shadowOffsetY = 3 * u;
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#3d1a63');
  grad.addColorStop(0.55, '#5c1030');
  grad.addColorStop(1, '#1d2a6b');
  ctx.fillStyle = grad;
  roundRectPath(ctx, x, y, w, h, 12 * u);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3 * u;
  ctx.strokeStyle = '#ffd76a';
  roundRectPath(ctx, x + 4 * u, y + 4 * u, w - 8 * u, h - 8 * u, 9 * u);
  ctx.stroke();
  // Diamond lattice.
  ctx.save();
  roundRectPath(ctx, x + 7 * u, y + 7 * u, w - 14 * u, h - 14 * u, 8 * u);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,215,106,0.28)';
  ctx.lineWidth = 1.4 * u;
  const step = 18 * u;
  for (let d = -h; d < w + h; d += step) {
    ctx.beginPath(); ctx.moveTo(x + d, y); ctx.lineTo(x + d + h, y + h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + d + h, y); ctx.lineTo(x + d, y + h); ctx.stroke();
  }
  ctx.restore();
  // Lantern emblem with four suit glyphs around it.
  const cx = x + w / 2;
  const cy = y + h / 2;
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.42);
  glow.addColorStop(0, 'rgba(255,220,140,0.9)');
  glow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, w * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.17, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a3c05';
  ctx.lineWidth = 2 * u;
  for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.abs(f) * w * 0.28 + 2 * u, h * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c2e05';
  ctx.fillRect(cx - w * 0.09, cy - h * 0.2, w * 0.18, h * 0.045);
  ctx.fillRect(cx - w * 0.09, cy + h * 0.155, w * 0.18, h * 0.045);
  const orbit = [['ember', 0, -1], ['tide', 1, 0], ['thorn', 0, 1], ['star', -1, 0]];
  for (const [suit, ox, oy] of orbit) {
    drawSuitIcon(ctx, suit, cx + ox * w * 0.34, cy + oy * h * 0.34, 20 * u);
  }
  ctx.restore();
}

// Lane creature token: art, name and huge ATK/HP, status chips underneath.
export function drawLaneCreature(ctx, card, creature, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = suit.deep;
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = opts.targetable ? 4 : 2.5;
  ctx.strokeStyle = opts.targetable ? '#ff5a4e' : RARITIES[card.rarity].trim;
  roundRectPath(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 11);
  ctx.stroke();
  drawCardArt(ctx, card, x + 6, y + 6, w - 12, h - 52);
  ctx.fillStyle = '#fff7e0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFont(ctx, card.name, w - 56, 16, 800);
  ctx.fillText(card.name, x + w / 2, y + h - 36);
  drawSuitIcon(ctx, card.suit, x + 17, y + 17, 22);
  if (card.effect === 'taunt') {
    ctx.fillStyle = '#ffd76a';
    roundRectPath(ctx, x + w / 2 - 34, y + 6, 68, 19, 9);
    ctx.fill();
    ctx.fillStyle = '#5c3a05';
    ctx.font = '900 11px Verdana, sans-serif';
    ctx.fillText('⛨ TAUNT', x + w / 2, y + 16);
  }
  statBadge(ctx, x + 20, y + h - 16, 17, opts.atk ?? creature.atk, 'atk');
  statBadge(ctx, x + w - 20, y + h - 16, 17, creature.hp, 'hp');
  // Status chips with numerals.
  const chips = [];
  const st = creature.statuses;
  if (st.burn) chips.push(['burn', st.burn, '#e8491d', '♨']);
  if (st.soak) chips.push(['soak', st.soak, '#1d7fd8', '💧']);
  if (st.thorn) chips.push(['thorn', st.thorn, '#2e9e4f', '♣']);
  if (st.starlight) chips.push(['starlight', st.starlight, '#7b3fd4', '✦']);
  chips.forEach(([name, n, color, glyph], i) => {
    const chipX = x + 44 + i * 40;
    ctx.fillStyle = color;
    roundRectPath(ctx, chipX, y + h - 27, 36, 21, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 12px Verdana, sans-serif';
    ctx.fillText(`${glyph}${n}`, chipX + 18, y + h - 16);
  });
  ctx.restore();
}

// Rival / player portrait bust in a gilt ring.
export function drawPortrait(ctx, who, cx, cy, r) {
  const suit = SUITS[who.suit || 'star'];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  const bg = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.2, cx, cy, r);
  bg.addColorStop(0, suit.soft);
  bg.addColorStop(1, suit.deep);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.clip();
  // Lantern dots behind.
  ctx.fillStyle = 'rgba(255,230,170,0.75)';
  for (const [ox, oy, s] of [[-0.62, -0.5, 0.1], [0.6, -0.62, 0.13], [0.72, 0.1, 0.09], [-0.74, 0.16, 0.08]]) {
    ctx.beginPath();
    ctx.ellipse(cx + ox * r, cy + oy * r, s * r, s * r * 1.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Robe and shoulders.
  ctx.fillStyle = who.robe || '#43207d';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.95, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.8, cy + r * 0.28, cx - r * 0.34, cy + r * 0.34);
  ctx.lineTo(cx + r * 0.34, cy + r * 0.34);
  ctx.quadraticCurveTo(cx + r * 0.8, cy + r * 0.28, cx + r * 0.95, cy + r);
  ctx.closePath();
  ctx.fill();
  // Collar trim + suit emblem on the chest.
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = r * 0.07;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.3, cy + r * 0.36);
  ctx.lineTo(cx, cy + r * 0.72);
  ctx.lineTo(cx + r * 0.3, cy + r * 0.36);
  ctx.stroke();
  drawSuitIcon(ctx, who.suit || 'star', cx, cy + r * 0.82, r * 0.34);
  // Neck and face.
  ctx.fillStyle = who.skin || '#f2c49b';
  ctx.fillRect(cx - r * 0.13, cy + r * 0.12, r * 0.26, r * 0.3);
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.18, r * 0.42, r * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath(); ctx.ellipse(cx - r * 0.43, cy - r * 0.14, r * 0.09, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + r * 0.43, cy - r * 0.14, r * 0.09, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  // Hair / headwear variants.
  ctx.fillStyle = who.hair || '#241040';
  if (who.hat === 'hood') {
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.2, r * 0.58, r * 0.66, 0, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(cx + r * 0.58, cy + r * 0.4, cx + r * 0.4, cy + r * 0.42);
    ctx.quadraticCurveTo(cx + r * 0.46, cy - r * 0.3, cx, cy - r * 0.62);
    ctx.quadraticCurveTo(cx - r * 0.46, cy - r * 0.3, cx - r * 0.4, cy + r * 0.42);
    ctx.quadraticCurveTo(cx - r * 0.58, cy + r * 0.4, cx - r * 0.58, cy - r * 0.2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.52, r * 0.46, r * 0.34, 0, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(cx + r * 0.48, cy - r * 0.34, cx + r * 0.34, cy - r * 0.44);
    ctx.quadraticCurveTo(cx, cy - r * 0.68, cx - r * 0.34, cy - r * 0.44);
    ctx.quadraticCurveTo(cx - r * 0.48, cy - r * 0.34, cx - r * 0.46, cy - r * 0.52);
    ctx.fill();
    if (who.hat === 'cap') {
      ctx.fillStyle = suit.main;
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.62, r * 0.4, r * 0.22, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - r * 0.52, cy - r * 0.66, r * 1.04, r * 0.09);
    } else if (who.hat === 'circlet' || who.hat === 'crown') {
      ctx.fillStyle = '#ffd76a';
      if (who.hat === 'crown') {
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.42, cy - r * 0.6);
        ctx.lineTo(cx - r * 0.42, cy - r * 0.95);
        ctx.lineTo(cx - r * 0.2, cy - r * 0.74);
        ctx.lineTo(cx, cy - r * 1.02);
        ctx.lineTo(cx + r * 0.2, cy - r * 0.74);
        ctx.lineTo(cx + r * 0.42, cy - r * 0.95);
        ctx.lineTo(cx + r * 0.42, cy - r * 0.6);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillRect(cx - r * 0.44, cy - r * 0.66, r * 0.88, r * 0.1);
        drawSuitIcon(ctx, who.suit || 'star', cx, cy - r * 0.61, r * 0.3, '#7b3fd4');
      }
    } else if (who.hat === 'beard') {
      ctx.fillStyle = '#d8d2c4';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.36, cy - r * 0.02);
      ctx.quadraticCurveTo(cx - r * 0.3, cy + r * 0.62, cx, cy + r * 0.78);
      ctx.quadraticCurveTo(cx + r * 0.3, cy + r * 0.62, cx + r * 0.36, cy - r * 0.02);
      ctx.quadraticCurveTo(cx, cy + r * 0.3, cx - r * 0.36, cy - r * 0.02);
      ctx.fill();
    }
  }
  // Face: brows, eyes, nose, mouth, blush.
  ctx.strokeStyle = 'rgba(60,32,18,0.9)';
  ctx.lineWidth = Math.max(1.6, r * 0.045);
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * r * 0.1, cy - r * 0.3);
    ctx.quadraticCurveTo(cx + s * r * 0.2, cy - r * 0.36, cx + s * r * 0.3, cy - r * 0.3);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a1608';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * r * 0.19, cy - r * 0.18, r * 0.055, r * 0.085, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx + s * r * 0.17, cy - r * 0.21, r * 0.02, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1608';
  }
  ctx.strokeStyle = 'rgba(140,80,50,0.8)';
  ctx.lineWidth = Math.max(1.2, r * 0.032);
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.12);
  ctx.quadraticCurveTo(cx + r * 0.05, cy + r * 0.02, cx, cy + r * 0.05);
  ctx.stroke();
  if (who.hat !== 'beard') {
    ctx.strokeStyle = '#9c4a3a';
    ctx.lineWidth = Math.max(1.8, r * 0.05);
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.1, r * 0.14, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(244,130,110,0.4)';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * r * 0.3, cy + r * 0.02, r * 0.09, r * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = Math.max(3, r * 0.07);
  ctx.strokeStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.5, r * 0.03);
  ctx.strokeStyle = suit.deep;
  ctx.beginPath();
  ctx.arc(cx, cy, r + Math.max(3, r * 0.07), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
