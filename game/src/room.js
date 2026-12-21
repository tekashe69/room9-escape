// Drawing Room 9: one lamplit study in a single frame, canvas 2D, no image files.
// Palette of unease: ink-teal walls, oxblood rug, brass that catches the lamp,
// one cold window. What matters (clock, locks, keypad) catches the eye second.
import { ITEMS, locksBeaten } from './puzzles.js';

export const W = 1280;
export const H = 720;

const INK = '#0b0e14';
const BRASS = '#c9a35c';
const PAPER = '#e8dcc0';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function box(ctx, x, y, w, h, fill, r = 4) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}
function text(ctx, s, x, y, size, fill, align = 'left', weight = '600', font = 'Georgia, serif') {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function grad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}
// Soft contact shadow under furniture, grounds it on the floor/wall.
function shadow(ctx, cx, cy, rx, ry, alpha = 0.38) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// Beveled panel: dark body, lit top/left edges, shaded bottom/right —
// the cheap trick that makes flat canvas shapes read as carved wood/metal.
function bevel(ctx, x, y, w, h, fill, r = 4, light = 'rgba(255,226,170,0.28)') {
  box(ctx, x, y, w, h, fill, r);
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.fillStyle = light;
  ctx.fillRect(x, y, w, 2.2);
  ctx.fillRect(x, y, 2.2, h);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(x, y + h - 2.6, w, 2.6);
  ctx.fillRect(x + w - 2.6, y, 2.6, h);
  // Diagonal sheen sweeping from the lamp side.
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(255,220,170,0.10)');
  sheen.addColorStop(0.45, 'rgba(255,220,170,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}
// Soft radial pool of light (lamp halo, keypad glow, moon spill).
function glowPool(ctx, cx, cy, radius, color, alpha) {
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(0.55, color.replace('A', String(alpha * 0.38)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
}
// Ambient occlusion: darkness pooling in corners and along the skirting.
function ambientOcclusion(ctx) {
  const corners = [[0, 54], [W, 54], [0, 648], [W, 648]];
  for (const [cx, cy] of corners) {
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 380);
    g.addColorStop(0, 'rgba(0,0,0,0.42)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 54, W, 594);
  }
  const skirt = ctx.createLinearGradient(0, 520, 0, 648);
  skirt.addColorStop(0, 'rgba(0,0,0,0)');
  skirt.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = skirt;
  ctx.fillRect(0, 520, W, 128);
}
// Dust motes drifting in the lamp cone — deterministic, slow, alive.
function dustMotes(ctx, t) {
  const r = rand(1234);
  for (let i = 0; i < 42; i++) {
    const seedX = r(); const seedY = r(); const seedS = r();
    const x = 96 + seedX * 300 + Math.sin(t / 2400 + i * 1.7) * 9;
    const y = 352 + ((seedY * 110 + t / (90 + seedS * 70)) % 110);
    const a = 0.10 + seedS * 0.30;
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + seedS * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,226,170,${a})`;
    ctx.fill();
  }
}
// Deterministic wood grain: wavy horizontal streaks clipped to a rect.
function woodGrain(ctx, x, y, w, h, seed, alpha = 0.16) {
  ctx.save();
  rr(ctx, x, y, w, h, 4);
  ctx.clip();
  const r = rand(seed);
  for (let i = 0; i < Math.max(4, h / 9); i++) {
    const gy = y + 4 + r() * (h - 8);
    ctx.beginPath();
    ctx.moveTo(x, gy);
    for (let gx = x; gx <= x + w; gx += 32) {
      ctx.lineTo(gx, gy + Math.sin(gx / 47 + seed + i) * 2.2);
    }
    ctx.strokeStyle = i % 3 ? `rgba(0,0,0,${alpha})` : `rgba(255,214,160,${alpha * 0.55})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

// Deterministic pseudo-random for book spines and rain, stable between frames.
function rand(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// Lightning on a fixed storm schedule: first strike ~6s in, then every
// 7–14s, each a double flash. Deterministic from elapsed time, so the
// room, the silhouette and the thunder all agree frame to frame.
export function lightningAt(elapsed) {
  const r = rand(20261222);
  let strike = 6000;
  let id = 0;
  while (elapsed > strike + 1100) { strike += 7000 + r() * 7000; id += 1; }
  const dt = elapsed - strike;
  if (dt < 0) return { level: 0, id };
  const pulse = (at, width, peak) => peak * Math.exp(-((dt - at) ** 2) / (2 * width * width));
  const level = Math.min(1, pulse(60, 55, 1) + pulse(230, 90, 0.75) + pulse(520, 160, 0.35));
  return { level, id };
}

// Storm wind through the cracked sash: a slow breathing base, sharper
// gusts every ~9s, and a hard shove synced to each lightning flash so
// curtains, rain and shadows all surge together.
export function windAt(t, flash = 0) {
  const base = 0.45 + 0.28 * Math.sin(t / 2100) + 0.17 * Math.sin(t / 733 + 1.4);
  const gustCycle = (t % 9200) / 9200;
  const gust = Math.max(0, Math.sin(gustCycle * Math.PI * 2 - Math.PI / 2)) ** 5;
  return Math.min(1.6, Math.max(0.08, base + gust * 0.75 + flash * 0.85));
}

// Lamp flicker: mostly steady, a brief brown-out dip every ~11s.
export function lampFlicker(t) {
  const dipCycle = (t % 11000) / 11000;
  const dip = Math.max(0, Math.sin(dipCycle * Math.PI * 2 - Math.PI / 2)) ** 24;
  return 0.94 + 0.06 * Math.sin(t / 310) * Math.sin(t / 97) - dip * 0.34;
}

function drawWalls(ctx, t, lampOn, flash) {
  // Teal wall, warmer toward the lamp (left), colder toward the door.
  grad(ctx, 0, 54, W, 512, [[0, '#2a4448'], [0.45, '#1f363d'], [0.78, '#182b33'], [1, '#121f27']]);
  const warmth = ctx.createLinearGradient(0, 0, W, 0);
  warmth.addColorStop(0, lampOn ? 'rgba(255,190,110,0.13)' : 'rgba(90,130,170,0.06)');
  warmth.addColorStop(0.42, 'rgba(255,190,110,0)');
  warmth.addColorStop(1, 'rgba(70,130,160,0.10)');
  ctx.fillStyle = warmth;
  ctx.fillRect(0, 54, W, 512);
  // Faint vertical silk stripes under the damask.
  for (let x = 0; x < W; x += 28) {
    ctx.fillStyle = (x / 28) % 2 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, 54, 14, 416);
  }
  // Crown molding: stacked shadow lines under the ceiling.
  ctx.fillStyle = '#0d151b';
  ctx.fillRect(0, 54, W, 10);
  ctx.fillStyle = 'rgba(201,163,92,0.34)';
  ctx.fillRect(0, 64, W, 2.4);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(0, 67, W, 5);
  // Faded diamond wallpaper.
  ctx.save();
  ctx.strokeStyle = 'rgba(201,163,92,0.11)';
  ctx.lineWidth = 1;
  for (let x = -40; x < W; x += 56) {
    for (let y = 70; y < 560; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x + 28, y);
      ctx.lineTo(x + 56, y + 28);
      ctx.lineTo(x + 28, y + 56);
      ctx.lineTo(x, y + 28);
      ctx.closePath();
      ctx.stroke();
      // Damask dot at each diamond's heart.
      ctx.beginPath();
      ctx.arc(x + 28, y + 28, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(201,163,92,0.14)';
      ctx.fill();
      // Tiny leaf sprig above each dot, like faded block-printed paper.
      ctx.strokeStyle = 'rgba(160,200,180,0.10)';
      ctx.beginPath();
      ctx.moveTo(x + 28, y + 20);
      ctx.quadraticCurveTo(x + 20, y + 12, x + 22, y + 5);
      ctx.moveTo(x + 28, y + 20);
      ctx.quadraticCurveTo(x + 36, y + 12, x + 34, y + 5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(201,163,92,0.11)';
    }
  }
  ctx.restore();
  // Age stains and hairline cracks, barely there.
  const stain = rand(88);
  for (let i = 0; i < 7; i++) {
    const sx = stain() * W; const sy = 90 + stain() * 340;
    glowPool(ctx, sx, sy, 46 + stain() * 70, 'rgba(20,26,18,A)', 0.16);
  }
  // Picture rail and a soft falloff toward the room's edges.
  ctx.fillStyle = 'rgba(201,163,92,0.20)';
  ctx.fillRect(0, 66, W, 3);
  const edge = ctx.createLinearGradient(0, 0, W, 0);
  edge.addColorStop(0, 'rgba(0,0,0,0.30)');
  edge.addColorStop(0.18, 'rgba(0,0,0,0)');
  edge.addColorStop(0.82, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 54, W, 512);
  // Wainscot: chair rail with a lit top edge, recessed beveled panels.
  grad(ctx, 0, 470, W, 96, [[0, '#2c3e42'], [0.5, '#22333a'], [1, '#141f26']]);
  ctx.fillStyle = '#3d545c';
  ctx.fillRect(0, 464, W, 7);
  ctx.fillStyle = lampOn ? 'rgba(255,226,170,0.30)' : 'rgba(160,200,235,0.18)';
  ctx.fillRect(0, 464, W, 1.8);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 471, W, 4);
  for (let x = 24; x < W; x += 128) {
    bevel(ctx, x, 486, 96, 62, '#1d2c33', 3, 'rgba(190,220,215,0.16)');
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.strokeRect(x + 8, 493, 80, 48);
    ctx.strokeStyle = 'rgba(190,220,215,0.10)';
    ctx.strokeRect(x + 10, 495, 76, 44);
  }
  // Skirting board.
  ctx.fillStyle = '#10181e';
  ctx.fillRect(0, 556, W, 11);
  ctx.fillStyle = 'rgba(255,226,170,0.14)';
  ctx.fillRect(0, 556, W, 1.6);
  // Floorboards in shallow perspective, grained, lamp sheen on the varnish.
  grad(ctx, 0, 566, W, 82, [[0, '#4a3423'], [0.55, '#38271a'], [1, '#221710']]);
  woodGrain(ctx, 0, 566, W, 82, 41, 0.20);
  for (let i = 0; i <= 10; i++) {
    line(ctx, i * 140 - 60, 648, i * 128, 566, 'rgba(0,0,0,0.55)', 2.4);
    line(ctx, i * 140 - 57, 648, i * 128 + 3, 566, 'rgba(255,214,160,0.10)', 1.2);
  }
  line(ctx, 0, 592, W, 592, 'rgba(0,0,0,0.42)', 2.2);
  line(ctx, 0, 622, W, 622, 'rgba(0,0,0,0.42)', 2.2);
  line(ctx, 0, 594, W, 594, 'rgba(255,214,160,0.08)', 1.2);
  // Plank end joints, staggered.
  const joint = rand(64);
  for (let i = 0; i < 9; i++) {
    const jx = joint() * W; const jy = [578, 606, 636][i % 3];
    line(ctx, jx, jy - 12, jx + 4, jy + 14, 'rgba(0,0,0,0.5)', 2.2);
  }
  // Warm reflection streak under the lamp, cold one under the window.
  if (lampOn) glowPool(ctx, 210, 612, 240, 'rgba(255,190,110,A)', 0.16);
  glowPool(ctx, 120, 600, 170, 'rgba(140,180,220,A)', (lampOn ? 0.10 : 0.20) + flash * 0.30);
  if (lampOn) {
    // Lamp glow, breathing slightly: hot core, wide halo, floor pool.
    const flicker = lampFlicker(t);
    glowPool(ctx, 168, 374, 150, 'rgba(255,214,140,A)', 0.42 * flicker);
    glowPool(ctx, 190, 392, 470, 'rgba(255,190,105,A)', 0.30 * flicker);
    glowPool(ctx, 260, 600, 330, 'rgba(255,180,95,A)', 0.14 * flicker);
  }
  // Cold moon shaft slanting in from the window panes.
  ctx.save();
  const shaft = ctx.createLinearGradient(60, 120, 430, 560);
  shaft.addColorStop(0, `rgba(165,200,235,${(lampOn ? 0.14 : 0.26) + flash * 0.24})`);
  shaft.addColorStop(1, 'rgba(165,200,235,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(52, 110); ctx.lineTo(190, 110); ctx.lineTo(470, 580); ctx.lineTo(190, 580);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glowPool(ctx, 120, 210, 360, 'rgba(140,180,220,A)', (lampOn ? 0.18 : 0.30) + flash * 0.42);
}

function drawWindow(ctx, t, flash) {
  box(ctx, 34, 88, 172, 248, '#0d1622', 6);
  ctx.save();
  rr(ctx, 44, 98, 152, 228, 4);
  ctx.clip();
  grad(ctx, 44, 98, 152, 228, [[0, '#12233a'], [1, '#0a1420']]);
  if (flash > 0.02) {
    // Lightning whites out the sky behind the rooftops.
    ctx.fillStyle = `rgba(196,222,248,${flash * 0.62})`;
    ctx.fillRect(44, 98, 152, 228);
    // The bolt itself, a jagged tear in the left pane.
    ctx.strokeStyle = `rgba(240,248,255,${flash * 0.9})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(84, 100); ctx.lineTo(72, 138); ctx.lineTo(86, 142); ctx.lineTo(64, 196);
    ctx.lineTo(78, 198); ctx.lineTo(58, 244);
    ctx.stroke();
    ctx.strokeStyle = `rgba(170,205,245,${flash * 0.45})`;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  // Moon halo behind the crescent.
  const halo = ctx.createRadialGradient(158, 140, 8, 158, 140, 62);
  halo.addColorStop(0, 'rgba(210,228,245,0.35)');
  halo.addColorStop(1, 'rgba(210,228,245,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(92, 74, 132, 132);
  ctx.beginPath();
  ctx.arc(158, 140, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#dfe9f2';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(149, 133, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#12233a';
  ctx.fill();
  // Rooftops and a streetlamp.
  ctx.fillStyle = '#08101a';
  ctx.beginPath();
  ctx.moveTo(44, 326); ctx.lineTo(44, 272); ctx.lineTo(96, 246); ctx.lineTo(140, 272);
  ctx.lineTo(196, 258); ctx.lineTo(196, 326); ctx.closePath(); ctx.fill();
  const lampGlow = ctx.createRadialGradient(76, 252, 2, 76, 252, 44);
  lampGlow.addColorStop(0, 'rgba(255,214,140,0.9)');
  lampGlow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(28, 204, 96, 96);
  if (flash > 0.06) {
    // Someone standing outside the glass, visible only in the flash:
    // head, shoulders, a coat that ends below the sill. Drawn twice,
    // offset, so the edges blur like a shadow on wet glass.
    const a = Math.min(0.92, flash * 1.25);
    for (const [ox, alpha] of [[-3, a * 0.35], [0, a]]) {
      ctx.fillStyle = `rgba(4,8,14,${alpha})`;
      ctx.beginPath();
      ctx.arc(150 + ox, 188, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(150 + ox - 30, 326);
      ctx.quadraticCurveTo(150 + ox - 30, 238, 150 + ox - 15, 214);
      ctx.quadraticCurveTo(150 + ox, 202, 150 + ox + 15, 214);
      ctx.quadraticCurveTo(150 + ox + 30, 238, 150 + ox + 30, 326);
      ctx.closePath();
      ctx.fill();
    }
  }
  // A cat crosses the rooftops outside, rarely: 4s every ~47s, tail up,
  // picking its way along the ridge. Easy to miss; that's the point.
  const catCycle = t % 47000;
  if (catCycle > 9000 && catCycle < 13500) {
    const p = (catCycle - 9000) / 4500;
    const cxp = 30 + p * 180;
    const cyp = 252 - Math.sin(p * Math.PI) * 14 + Math.abs(Math.sin(t / 140)) * -2;
    ctx.fillStyle = 'rgba(5,9,15,0.92)';
    ctx.beginPath(); ctx.ellipse(cxp, cyp, 15, 7, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cxp + 15, cyp - 6, 6, 0, Math.PI * 2); ctx.fill();
    for (const ear of [-4, 3]) {
      ctx.beginPath();
      ctx.moveTo(cxp + 15 + ear, cyp - 10); ctx.lineTo(cxp + 17 + ear, cyp - 17);
      ctx.lineTo(cxp + 20 + ear, cyp - 10); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(5,9,15,0.92)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cxp - 14, cyp - 2);
    ctx.quadraticCurveTo(cxp - 26, cyp - 14, cxp - 22 + Math.sin(t / 300) * 4, cyp - 26);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    for (const [lx, ph] of [[-9, 0], [-3, 2.4], [7, 3.6], [12, 1.2]]) {
      const step = Math.sin(t / 150 + ph) * 4;
      line(ctx, cxp + lx, cyp + 5, cxp + lx + step, cyp + 15, 'rgba(5,9,15,0.92)', 2.6);
    }
    // Two pinprick eyes catching the streetlamp.
    ctx.fillStyle = 'rgba(255,214,140,0.85)';
    ctx.beginPath(); ctx.arc(cxp + 17, cyp - 7, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cxp + 20, cyp - 7, 1.1, 0, Math.PI * 2); ctx.fill();
  }
  // Rain streaks outside, slanting harder when the wind gusts.
  const wind = windAt(t, flash);
  const r = rand(41);
  ctx.strokeStyle = 'rgba(180,205,230,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    const x = 48 + r() * 144;
    const y = 98 + ((r() * 228 + t / 6) % 228);
    line(ctx, x, y, x - 3 - wind * 7, y + 13, 'rgba(180,205,230,0.45)', 1.3);
  }
  // Wet-glass sheen, two diagonal reflections.
  ctx.fillStyle = 'rgba(200,222,240,0.07)';
  ctx.beginPath();
  ctx.moveTo(70, 326); ctx.lineTo(150, 98); ctx.lineTo(182, 98); ctx.lineTo(104, 326);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(118, 326); ctx.lineTo(196, 104); ctx.lineTo(196, 150); ctx.lineTo(140, 326);
  ctx.closePath(); ctx.fill();
  // Droplets crawling down the inside of the glass, each dragging a
  // thinning trail and wobbling as it gathers weight.
  const drops = rand(777);
  for (let i = 0; i < 26; i++) {
    const dx = 52 + drops() * 136;
    const speed = 0.008 + drops() * 0.02;
    const dy = 104 + ((drops() * 220 + t * speed) % 220);
    const wob = Math.sin(t / 420 + i * 2.3) * 1.6;
    const trail = 14 + drops() * 30;
    const tg = ctx.createLinearGradient(0, dy - trail, 0, dy);
    tg.addColorStop(0, 'rgba(190,215,240,0)');
    tg.addColorStop(1, 'rgba(190,215,240,0.35)');
    ctx.fillStyle = tg;
    ctx.fillRect(dx + wob - 1, dy - trail, 2, trail);
    ctx.beginPath();
    ctx.ellipse(dx + wob, dy, 2.2, 3.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(205,228,248,0.75)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(dx + wob - 0.7, dy - 1, 0.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  }
  ctx.restore();
  shadow(ctx, 120, 348, 104, 12, 0.35);
  ctx.strokeStyle = '#05080d';
  ctx.lineWidth = 7;
  ctx.strokeRect(44, 98, 152, 228);
  ctx.strokeStyle = 'rgba(201,163,92,0.28)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(40, 94, 160, 236);
  line(ctx, 120, 98, 120, 326, '#05080d', 6);
  line(ctx, 44, 212, 196, 212, '#05080d', 6);
  // Mullion highlights where moonlight catches the wood.
  line(ctx, 117, 98, 117, 326, 'rgba(190,220,245,0.28)', 1.6);
  line(ctx, 44, 209, 196, 209, 'rgba(190,220,245,0.22)', 1.6);
  // The lower-right sash hangs open a crack on a broken latch: its frame
  // sits skewed toward the room, cold air and rain slant in through the
  // gap, and the sill below is wet. The gap breathes with the wind.
  const gap = 5 + wind * 5;
  ctx.fillStyle = 'rgba(3,6,11,0.92)';
  ctx.beginPath();
  ctx.moveTo(196, 212); ctx.lineTo(196 + gap, 220); ctx.lineTo(196 + gap, 334);
  ctx.lineTo(196, 326); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0a1119';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(124, 216); ctx.lineTo(196 + gap, 224); ctx.lineTo(196 + gap, 334);
  ctx.lineTo(124, 326); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,220,245,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(196 + gap, 224); ctx.lineTo(196 + gap, 334); ctx.stroke();
  // Rain slanting in through the crack, faster in a gust.
  const inRain = rand(31337);
  for (let i = 0; i < 16; i++) {
    const rx = 150 + inRain() * 52;
    const ry = 216 + ((inRain() * 120 + t / (5 - wind)) % 120);
    line(ctx, rx, ry, rx - 6 - wind * 9, ry + 15,
      `rgba(190,218,245,${0.22 + wind * 0.2})`, 1.3);
  }
  // Cold air ribbons curling in, visible against the warm room.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const ay = 238 + i * 34 + Math.sin(t / 640 + i * 2.1) * 6;
    ctx.moveTo(200 + gap, ay);
    ctx.bezierCurveTo(238, ay - 12 - wind * 8, 262, ay + 14, 300 + wind * 26, ay - 4);
    ctx.strokeStyle = `rgba(190,220,245,${0.05 + wind * 0.07})`;
    ctx.lineWidth = 5 - i;
    ctx.stroke();
  }
  // Heavy curtains, tied back, blown inward by the storm: folds billow,
  // hems lift and ripple, the right curtain (by the open sash) flies
  // hardest, and gusts synced to lightning shove both at once.
  for (const side of [0, 1]) {
    const cx0 = side ? 196 : 44;
    const dir = side ? -1 : 1;
    const blow = (side ? 1.35 : 0.8) * wind;
    for (let i = 0; i < 5; i++) {
      const fx = cx0 + dir * i * 9;
      const sway = Math.sin(t / 980 + side * 1.9 + i * 0.55) * (2.2 + i * 1.1) * (0.5 + blow)
        + dir * blow * (2.5 + i * 1.4);
      const hem = Math.sin(t / 760 + side * 2.4 + i * 0.7) * (4 + i * 1.8) * (0.5 + blow)
        + dir * blow * (5 + i * 2.2);
      const lift = Math.max(0, Math.sin(t / 860 + side * 1.6 + i * 0.8)) * (5 + i * 2.2) * blow;
      const fg = ctx.createLinearGradient(fx, 0, fx + dir * 18, 0);
      fg.addColorStop(0, '#3d1f24');
      fg.addColorStop(0.5, '#6b363e');
      fg.addColorStop(1, '#2a151a');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(fx, 92);
      ctx.quadraticCurveTo(fx + dir * 22 + sway, 205, fx + dir * 5 + hem, 332 - lift);
      ctx.quadraticCurveTo(fx + dir * 12 + hem, 340 - lift * 1.25, fx + dir * 19 + hem, 330 - lift * 0.8);
      ctx.quadraticCurveTo(fx + dir * 30 + sway, 205, fx + dir * 17, 92);
      ctx.closePath();
      ctx.fill();
      // Rim light on the fold edge facing the window.
      ctx.strokeStyle = `rgba(190,220,245,${0.10 + flash * 0.25})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(fx + dir * 17, 96);
      ctx.quadraticCurveTo(fx + dir * 30 + sway, 205, fx + dir * 19 + hem, 328 - lift * 0.8);
      ctx.stroke();
    }
    // Brass tieback band gathering the folds, swinging with them.
    ctx.save();
    ctx.translate(cx0 + dir * 14 + Math.sin(t / 920 + side * 2.1) * 3.4 * (0.5 + blow)
      + dir * blow * 5, 252 - blow * 3);
    ctx.rotate(dir * (0.35 + blow * 0.12));
    bevel(ctx, -13, -4, 26, 8, '#a8843f', 4, 'rgba(255,240,200,0.55)');
    ctx.restore();
  }
  // Curtain rod with finials.
  line(ctx, 24, 86, 216, 86, '#241a12', 6);
  line(ctx, 24, 84, 216, 84, 'rgba(255,226,170,0.35)', 1.6);
  for (const fx of [22, 218]) {
    ctx.beginPath();
    ctx.arc(fx, 86, 7, 0, Math.PI * 2);
    ctx.fillStyle = BRASS;
    ctx.fill();
  }
  bevel(ctx, 26, 332, 188, 12, '#26333c', 3);
  // Wet sill: a cold sheen, beads of rain, one drip gathering and falling.
  const wet = ctx.createLinearGradient(26, 0, 214, 0);
  wet.addColorStop(0, 'rgba(170,205,240,0.10)');
  wet.addColorStop(0.75, 'rgba(170,205,240,0.34)');
  wet.addColorStop(1, 'rgba(170,205,240,0.12)');
  ctx.fillStyle = wet;
  ctx.fillRect(28, 333, 184, 3);
  const beads = rand(4242);
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.arc(36 + beads() * 168, 335 + beads() * 6, 1 + beads() * 1.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(205,228,248,0.65)';
    ctx.fill();
  }
  const dripCycle = (t % 2800) / 2800;
  if (dripCycle < 0.55) {
    ctx.beginPath();
    ctx.ellipse(188, 346 + dripCycle * 5, 2, 2 + dripCycle * 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(205,228,248,0.8)';
    ctx.fill();
  } else {
    const fall = (dripCycle - 0.55) / 0.45;
    ctx.beginPath();
    ctx.ellipse(188, 350 + fall * fall * 210, 1.7, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(205,228,248,${0.8 - fall * 0.5})`;
    ctx.fill();
  }
  shadow(ctx, 120, 352, 110, 10, 0.3);
}

// The curtains' shadow thrown on wall and floorboards, breathing with
// the same wind that moves the cloth — stronger in a lightning flash.
function drawCurtainShadow(ctx, t, flash, lampOn) {
  const wind = windAt(t, flash);
  const sway = Math.sin(t / 860 + 1.6) * 14 * (0.5 + wind) + wind * 22;
  const alpha = (lampOn ? 0.13 : 0.08) + flash * 0.22;
  ctx.save();
  ctx.fillStyle = `rgba(6,10,16,${alpha})`;
  for (let i = 0; i < 4; i++) {
    const x0 = 214 + i * 26 + sway * (0.4 + i * 0.22);
    ctx.beginPath();
    ctx.moveTo(x0, 120 + i * 8);
    ctx.quadraticCurveTo(x0 + 30 + sway * 0.5, 330, x0 + 66 + sway, 566);
    ctx.lineTo(x0 + 88 + sway, 566);
    ctx.quadraticCurveTo(x0 + 52 + sway * 0.5, 330, x0 + 20, 128 + i * 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawClock(ctx, t = 0) {
  const cx = 288; const cy = 152;
  // Cast shadow down-right, away from the lamp.
  shadow(ctx, cx + 14, cy + 60, 68, 72, 0.26);
  glowPool(ctx, cx, cy, 96, 'rgba(255,220,160,A)', 0.10);
  ctx.beginPath();
  ctx.arc(cx, cy + 5, 64, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 64, 0, Math.PI * 2);
  const rim = ctx.createRadialGradient(cx - 22, cy - 26, 10, cx, cy, 66);
  rim.addColorStop(0, '#5a4230');
  rim.addColorStop(0.75, '#2c2118');
  rim.addColorStop(1, '#17100b');
  ctx.fillStyle = rim;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 55, 0, Math.PI * 2);
  const face = ctx.createRadialGradient(cx - 16, cy - 18, 8, cx, cy, 56);
  face.addColorStop(0, '#f6ecd2');
  face.addColorStop(1, '#d9c8a4');
  ctx.fillStyle = face;
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Glass glint across the upper-left of the face.
  ctx.beginPath();
  ctx.arc(cx, cy, 50, Math.PI * 1.08, Math.PI * 1.42);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx, cx + Math.sin(a) * (big ? 42 : 47), cy - Math.cos(a) * (big ? 42 : 47),
      cx + Math.sin(a) * 52, cy - Math.cos(a) * 52, '#3a2c1c', big ? 4 : 2);
  }
  text(ctx, '12', cx, cy - 36, 17, '#3a2c1c', 'center');
  text(ctx, '6', cx, cy + 38, 17, '#3a2c1c', 'center');
  // Hands frozen at 7:42 — the clue in plain sight. Hour hand short and
  // thick (just shy of 8), minute hand long and thin with a counter-tail
  // (on the 42-minute mark, past the 8), so the two never read as one.
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(hourA) * 29, cy - Math.cos(hourA) * 29, '#1c1410', 8);
  line(ctx, cx - Math.sin(minA) * 11, cy + Math.cos(minA) * 11,
    cx + Math.sin(minA) * 46, cy - Math.cos(minA) * 46, '#1c1410', 4);
  ctx.beginPath();
  ctx.arc(cx + Math.sin(minA) * 46, cy - Math.cos(minA) * 46, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#8e2f2a';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = BRASS;
  ctx.fill();
  // Pendulum case below. The hands are frozen at 7:42 forever, but the
  // pendulum still swings — the room's one honest heartbeat, ticking
  // against a clue that refuses to move. Brass bob catches a glint at
  // each end of the swing.
  box(ctx, cx - 26, cy + 58, 52, 66, '#241a12', 6);
  box(ctx, cx - 19, cy + 65, 38, 52, '#10161c', 4);
  const swing = Math.sin(t / 640) * 0.34;
  const bobX = cx + Math.sin(swing) * 38;
  const bobY = cy + 66 + Math.cos(swing) * 40;
  // Motion ghost at the previous position.
  const ghost = Math.sin((t - 90) / 640) * 0.34;
  ctx.beginPath();
  ctx.arc(cx + Math.sin(ghost) * 38, cy + 66 + Math.cos(ghost) * 40, 8, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(201,163,92,0.22)';
  ctx.fill();
  line(ctx, cx, cy + 66, bobX, bobY, BRASS, 3);
  const bobGrad = ctx.createRadialGradient(bobX - 3, bobY - 3, 1, bobX, bobY, 9);
  bobGrad.addColorStop(0, '#f0d49a');
  bobGrad.addColorStop(0.55, '#c9a35c');
  bobGrad.addColorStop(1, '#7a5c2a');
  ctx.beginPath();
  ctx.arc(bobX, bobY, 8, 0, Math.PI * 2);
  ctx.fillStyle = bobGrad;
  ctx.fill();
  const glint = Math.abs(Math.cos(t / 640)) ** 8;
  if (glint > 0.25) glowPool(ctx, bobX, bobY, 20, 'rgba(255,230,170,A)', glint * 0.4);
  // Glass reflection down the case door.
  ctx.fillStyle = 'rgba(200,222,240,0.08)';
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy + 117); ctx.lineTo(cx + 2, cy + 65); ctx.lineTo(cx + 10, cy + 65);
  ctx.lineTo(cx - 6, cy + 117); ctx.closePath(); ctx.fill();
  text(ctx, '7:42', cx, cy + 140, 15, 'rgba(232,220,192,0.75)', 'center', '700');
}

function drawPainting(ctx, state) {
  const x = 430; const y = 98; const w = 184; const h = 168;
  if (state.paintingMoved) {
    // Bare plaster and the scratched combination.
    box(ctx, x + 6, y + 6, w - 12, h - 12, '#233039', 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
    text(ctx, '12 – 4 – 27', x + w / 2, y + h / 2 - 8, 27, '#d8c9a3', 'center', '700');
    text(ctx, 'scratched deep', x + w / 2, y + h / 2 + 26, 14, 'rgba(216,201,163,0.6)', 'center', '400', 'italic Georgia, serif');
    // The painting itself leans against the wall below, lighthouse facing out.
    ctx.save();
    ctx.translate(x + 8, 452);
    ctx.rotate(-0.045);
    box(ctx, 0, 0, 168, 116, '#3a2a16', 3);
    box(ctx, 8, 8, 152, 100, '#17303e', 2);
    // Sea and rocks along the bottom so the tower stands on something.
    ctx.fillStyle = '#0f2233';
    ctx.fillRect(8, 84, 152, 24);
    ctx.strokeStyle = 'rgba(220,235,245,0.5)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(30 + i * 38, 96 - (i % 2) * 5, 11, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#0a1826';
    ctx.beginPath();
    ctx.moveTo(52, 108); ctx.lineTo(72, 88); ctx.lineTo(102, 92); ctx.lineTo(120, 108);
    ctx.closePath(); ctx.fill();
    // Beam from the lamp room.
    ctx.fillStyle = 'rgba(255,230,170,0.25)';
    ctx.beginPath();
    ctx.moveTo(93, 27); ctx.lineTo(160, 12); ctx.lineTo(160, 46);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(72, 96); ctx.lineTo(78, 34); ctx.lineTo(92, 34); ctx.lineTo(98, 96);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8e2f2a';
    ctx.fillRect(76, 52, 18, 12);
    ctx.fillRect(74, 76, 22, 12);
    box(ctx, 77, 20, 16, 15, '#ffd98a', 2);
    ctx.fillStyle = '#3a2a16';
    ctx.beginPath();
    ctx.moveTo(74, 20); ctx.lineTo(85, 11); ctx.lineTo(96, 20);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return;
  }
  shadow(ctx, x + w / 2 + 12, y + h + 14, w * 0.58, 16, 0.42);
  bevel(ctx, x, y, w, h, '#4a3420', 4);
  woodGrain(ctx, x, y, w, h, 55, 0.14);
  bevel(ctx, x + 8, y + 8, w - 16, h - 16, '#a8843f', 3, 'rgba(255,240,200,0.5)');
  ctx.save();
  rr(ctx, x + 14, y + 14, w - 28, h - 28, 2);
  ctx.clip();
  grad(ctx, x, y, w, h, [[0, '#1b3448'], [0.62, '#274b5e'], [1, '#0f2233']]);
  // Lighthouse, beam, rocks, sea.
  ctx.fillStyle = 'rgba(255,230,170,0.28)';
  ctx.beginPath();
  ctx.moveTo(x + 96, y + 52);
  ctx.lineTo(x + w, y + 24);
  ctx.lineTo(x + w, y + 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(x + 84, y + 140); ctx.lineTo(x + 90, y + 58); ctx.lineTo(x + 104, y + 58);
  ctx.lineTo(x + 110, y + 140); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8e2f2a';
  ctx.fillRect(x + 87, y + 82, 20, 15);
  ctx.fillRect(x + 85, y + 112, 24, 15);
  box(ctx, x + 88, y + 44, 18, 16, '#ffd98a', 2);
  ctx.fillStyle = '#0a1826';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + h - 14); ctx.lineTo(x + 70, y + 128); ctx.lineTo(x + 130, y + 140);
  ctx.lineTo(x + w - 14, y + 126); ctx.lineTo(x + w - 14, y + h - 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,245,0.55)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x + 36 + i * 32, y + h - 26 - (i % 2) * 7, 13, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Canvas weave + varnish glare so it reads as an old oil painting.
  ctx.save();
  rr(ctx, x + 14, y + 14, w - 28, h - 28, 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let gy = y + 16; gy < y + h - 14; gy += 3) line(ctx, x + 14, gy, x + w - 14, gy, 'rgba(255,255,255,0.04)', 1);
  const glare = ctx.createLinearGradient(x, y, x + w, y + h);
  glare.addColorStop(0, 'rgba(255,240,210,0.14)');
  glare.addColorStop(0.4, 'rgba(255,240,210,0)');
  glare.addColorStop(1, 'rgba(0,0,0,0.20)');
  ctx.fillStyle = glare;
  ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  ctx.restore();
  // Four flat-head screws holding the frame.
  for (const [sx, sy] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#9aa4ab';
    ctx.fill();
    line(ctx, sx - 4, sy, sx + 4, sy, '#3c444a', 2);
  }
}

function drawBooks(ctx) {
  const x = 648; const y = 104; const w = 156; const h = 368;
  shadow(ctx, x + w / 2 + 10, y + h + 10, w * 0.66, 15, 0.48);
  shadow(ctx, x + w + 14, y + h / 2, 26, h * 0.46, 0.30);
  bevel(ctx, x - 6, y - 10, w + 12, 16, '#3a2a1c', 4);
  bevel(ctx, x, y, w, h, '#2a1e14', 4);
  // Recessed dark interior so shelves have depth.
  const inner = ctx.createLinearGradient(x, y, x + w, y);
  inner.addColorStop(0, 'rgba(0,0,0,0.55)');
  inner.addColorStop(0.5, 'rgba(0,0,0,0.18)');
  inner.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = inner;
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  woodGrain(ctx, x, y, w, h, 31, 0.10);
  ctx.strokeStyle = 'rgba(201,163,92,0.30)';
  ctx.lineWidth = 1.6;
  rr(ctx, x + 3, y + 3, w - 6, h - 6, 3);
  ctx.stroke();
  const r = rand(7);
  const palette = ['#6e2f28', '#274b5e', '#3f5a3a', '#71562a', '#46355e', '#7a4a2b', '#2b4a4a'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 14 + shelf * 90;
    let bx = x + 12;
    while (bx < x + w - 24) {
      const bw = 12 + r() * 13;
      const bh = 58 + r() * 18;
      if (r() > 0.12) {
        const top = sy + 76 - bh;
        shadow(ctx, bx + bw / 2 + 3, sy + 77, bw * 0.7, 4, 0.35);
        box(ctx, bx, top, bw, bh, palette[Math.floor(r() * palette.length)], 2);
        // Page block peeking at the top of taller spines.
        if (bh > 64) {
          ctx.fillStyle = 'rgba(232,220,192,0.75)';
          ctx.fillRect(bx + 2, top + 1.5, bw - 4, 3);
        }
        // Spine shading: lit left edge, shadowed right edge, gilt bands.
        ctx.fillStyle = 'rgba(255,240,210,0.20)';
        ctx.fillRect(bx + 1, top + 2, 2.4, bh - 4);
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(bx + bw - 3.4, top + 2, 2.4, bh - 4);
        ctx.fillStyle = 'rgba(201,163,92,0.75)';
        ctx.fillRect(bx + 2, top + 7, bw - 4, 2.4);
        ctx.fillRect(bx + 2, top + bh - 11, bw - 4, 2.4);
        ctx.fillStyle = 'rgba(232,220,192,0.55)';
        ctx.fillRect(bx + 3, top + 15, bw - 6, 2);
        if (bh > 66) ctx.fillRect(bx + 3, top + 21, bw - 6, 2);
      }
      bx += bw + 3;
    }
    bevel(ctx, x + 6, sy + 76, w - 12, 9, '#42301f', 2);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 6, sy + 85, w - 12, 5);
  }
}

function drawFuseBox(ctx, state) {
  const x = 826; const y = 148;
  shadow(ctx, x + 46, y + 130, 52, 10, 0.4);
  bevel(ctx, x, y, 78, 124, '#2e3d47', 6, 'rgba(200,230,240,0.22)');
  bevel(ctx, x + 8, y + 8, 62, 108, '#1a242e', 4, 'rgba(200,230,240,0.12)');
  // Conduit pipe running up the wall.
  line(ctx, x + 39, y, x + 39, 74, '#141d24', 9);
  line(ctx, x + 36, y, x + 36, 74, 'rgba(200,230,240,0.25)', 2);
  text(ctx, 'FUSES', x + 34, y + 24, 12, 'rgba(232,220,192,0.8)', 'center', '700', 'Arial, sans-serif');
  for (let i = 0; i < 3; i++) {
    const fy = y + 44 + i * 26;
    const filled = i < 2 || state.fuseIn;
    box(ctx, x + 18, fy, 42, 15, filled ? '#cfe3d8' : '#0c1218', 7);
    if (filled) {
      ctx.fillStyle = '#9aa4ab';
      ctx.fillRect(x + 18, fy + 2, 7, 11);
      ctx.fillRect(x + 53, fy + 2, 7, 11);
      ctx.fillStyle = i === 2 ? '#3f9e66' : '#7a4a2b';
      ctx.fillRect(x + 25, fy + 6, 28, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(x + 25, fy + 3, 28, 2);
    } else {
      text(ctx, 'empty', x + 39, fy + 8, 10, '#e08a7a', 'center', '700', 'Arial, sans-serif');
    }
  }
  if (state.fuseIn) {
    ctx.beginPath();
    ctx.arc(x + 64, y + 24, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#7fd8a4';
    ctx.fill();
  }
}

function drawDesk(ctx, state, t) {
  const lampOn = state.lampOn !== false;
  // Lamp first, behind the desk top. Shade is a cone opening DOWNWARD:
  // narrow neck at the top where the arm joins, wide rim at the bottom,
  // bulb peeking just below the rim.
  ctx.beginPath();
  ctx.ellipse(150, 438, 26, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#11161c';
  ctx.fill();
  line(ctx, 150, 436, 132, 372, '#11161c', 8);
  line(ctx, 132, 372, 168, 334, '#11161c', 8);
  ctx.beginPath();
  ctx.arc(132, 372, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#1c262e';
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();
  const shade = ctx.createLinearGradient(140, 330, 196, 330);
  shade.addColorStop(0, lampOn ? '#6e241f' : '#3d1a17');
  shade.addColorStop(0.45, lampOn ? '#a83a32' : '#57231f');
  shade.addColorStop(1, lampOn ? '#5e1f1a' : '#301310');
  ctx.beginPath();
  ctx.moveTo(154, 330); ctx.lineTo(182, 330); ctx.lineTo(198, 368); ctx.lineTo(138, 368);
  ctx.closePath();
  ctx.fillStyle = shade;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Warm underside of the rim, then the bulb below it.
  ctx.beginPath();
  ctx.ellipse(168, 368, 30, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = lampOn ? '#f2c98a' : '#4a3a30';
  ctx.fill();
  const flicker = lampOn ? lampFlicker(t) : 0;
  ctx.beginPath();
  ctx.arc(168, 374, 9, 0, Math.PI * 2);
  ctx.fillStyle = lampOn ? `rgba(255,224,160,${flicker})` : '#5a6a72';
  ctx.fill();
  if (!lampOn) {
    // Cold glass bulb, one moonlit glint, pull-chain hanging still.
    ctx.beginPath();
    ctx.arc(164, 370, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200,225,245,0.65)';
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(196, 372 + i * 6, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(201,163,92,0.8)';
      ctx.fill();
    }
  }
  // Volumetric light cone: layered, brightest at the bulb, pooling on
  // the desk with a soft elliptical hotspot.
  for (const [spread, alpha] of [[46, 0.16], [30, 0.20], [16, 0.24]]) {
    const spill = ctx.createLinearGradient(0, 372, 0, 448);
    spill.addColorStop(0, `rgba(255,214,140,${alpha * flicker})`);
    spill.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(168 - 26, 370); ctx.lineTo(168 + 26, 370);
    ctx.lineTo(168 + 26 + spread, 448); ctx.lineTo(168 - 26 - spread, 448);
    ctx.closePath();
    ctx.fill();
  }
  glowPool(ctx, 168, 374, 74, 'rgba(255,230,170,A)', 0.5 * flicker);
  ctx.save();
  ctx.translate(176, 440);
  ctx.scale(1, 0.22);
  const pool = ctx.createRadialGradient(0, 0, 6, 0, 0, 120);
  pool.addColorStop(0, `rgba(255,220,160,${0.34 * flicker})`);
  pool.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Desk body and top, grained and grounded with a floor shadow.
  shadow(ctx, 270, 594, 205, 17, 0.52);
  shadow(ctx, 440, 520, 30, 74, 0.28);
  bevel(ctx, 88, 428, 348, 18, '#5a3f27', 4, 'rgba(255,226,170,0.45)');
  woodGrain(ctx, 88, 428, 348, 18, 7, 0.22);
  // Varnish sheen where the lamp hits the desktop.
  const sheen = ctx.createLinearGradient(88, 0, 436, 0);
  sheen.addColorStop(0, lampOn ? 'rgba(255,220,160,0.30)' : 'rgba(150,190,225,0.10)');
  sheen.addColorStop(0.45, 'rgba(255,220,160,0.05)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = sheen;
  ctx.fillRect(90, 429, 344, 16);
  bevel(ctx, 98, 446, 328, 140, '#3d2b1d', 4);
  woodGrain(ctx, 98, 446, 328, 140, 13, 0.13);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(98, 574, 328, 12);
  // Papers, gears, an oil can on top.
  shadow(ctx, 306, 432, 62, 7, 0.35);
  ctx.save();
  ctx.translate(300, 420);
  ctx.rotate(-0.08);
  bevel(ctx, -52, -8, 104, 16, '#efe4c8', 2, 'rgba(255,255,255,0.6)');
  ctx.strokeStyle = 'rgba(58,44,28,0.6)';
  for (let i = 0; i < 3; i++) line(ctx, -42, -3 + i * 5, 38, -3 + i * 5, 'rgba(58,44,28,0.55)', 1.6);
  ctx.restore();
  for (const [gx, gy, gr] of [[392, 416, 17], [420, 424, 12]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 6;
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t / 4000;
      line(ctx, gx, gy, gx + Math.cos(a) * gr, gy + Math.sin(a) * gr, BRASS, 3);
    }
  }
  // Drawer front: padlock shut, or slid open with its contents gone.
  if (state.drawerOpen) {
    box(ctx, 262, 478, 164, 72, '#17100b', 4);
    box(ctx, 250, 528, 188, 16, '#4a3421', 3);
    box(ctx, 258, 544, 172, 34, '#2b1e14', 3);
    text(ctx, 'open', 344, 514, 15, 'rgba(127,216,164,0.9)', 'center', '700', 'Arial, sans-serif');
  } else {
    bevel(ctx, 262, 478, 164, 72, '#4a3421', 4);
    woodGrain(ctx, 262, 478, 164, 72, 21, 0.16);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.strokeRect(272, 488, 144, 52);
    ctx.strokeStyle = 'rgba(255,226,170,0.20)';
    ctx.strokeRect(274, 490, 140, 48);
    box(ctx, 322, 502, 44, 8, BRASS, 4);
    // Padlock.
    ctx.beginPath();
    ctx.arc(344, 528, 11, Math.PI, Math.PI * 2);
    ctx.strokeStyle = '#9aa4ab';
    ctx.lineWidth = 5;
    ctx.stroke();
    box(ctx, 330, 526, 28, 24, '#c9a35c', 4);
    ctx.beginPath();
    ctx.arc(344, 536, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#241a12';
    ctx.fill();
  }
  // Kneehole and legs.
  box(ctx, 116, 478, 122, 108, '#1d140e', 4);
}

function drawRug(ctx, state, t, lampOn) {
  ctx.save();
  ctx.translate(602, 592);
  ctx.scale(1, 0.24);
  ctx.beginPath();
  ctx.arc(0, 0, 172, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 168, 0, Math.PI * 2);
  const rugGrad = ctx.createRadialGradient(-60, -40, 30, 0, 0, 175);
  rugGrad.addColorStop(0, '#7a3530');
  rugGrad.addColorStop(0.6, '#5e2622');
  rugGrad.addColorStop(1, '#3d1714');
  ctx.fillStyle = rugGrad;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 146, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(201,163,92,0.7)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 104, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232,220,192,0.35)';
  ctx.lineWidth = 5;
  ctx.stroke();
  // Woven diamond medallion, clipped inside the rug.
  ctx.beginPath();
  ctx.arc(0, 0, 140, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(232,220,192,0.16)';
  ctx.lineWidth = 4;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 44 - 70, -150); ctx.lineTo(i * 44 + 70, 150);
    ctx.moveTo(i * 44 + 70, -150); ctx.lineTo(i * 44 - 70, 150);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, -86); ctx.lineTo(62, 0); ctx.lineTo(0, 86); ctx.lineTo(-62, 0);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(201,163,92,0.55)';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
  if (!state.rugSearched) {
    // A whisper of a clue: the brass key's bow peeks a few pixels from
    // under the rug's left edge and catches the light every few seconds.
    ctx.save();
    ctx.beginPath();
    ctx.arc(458, 590, 7, Math.PI * 0.55, Math.PI * 1.5);
    ctx.strokeStyle = 'rgba(217,178,106,0.9)';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(458, 590, 7, Math.PI * 0.8, Math.PI * 1.25);
    ctx.strokeStyle = 'rgba(255,240,200,0.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    shadow(ctx, 462, 598, 20, 4, 0.35);
    const cycle = (t % 3600) / 3600;
    const spark = Math.max(0, Math.sin(cycle * Math.PI * 2 - Math.PI / 2)) ** 6;
    if (spark > 0.03) {
      const sx = 452; const sy = 583;
      const r = 4 + spark * 9;
      glowPool(ctx, sx, sy, 26, 'rgba(255,230,170,A)', spark * (lampOn ? 0.5 : 0.34));
      ctx.strokeStyle = `rgba(255,244,210,${spark * 0.95})`;
      ctx.lineWidth = 1.8;
      line(ctx, sx - r, sy, sx + r, sy, ctx.strokeStyle, 1.8);
      line(ctx, sx, sy - r, sx, sy + r, ctx.strokeStyle, 1.8);
      line(ctx, sx - r * 0.55, sy - r * 0.55, sx + r * 0.55, sy + r * 0.55, `rgba(255,244,210,${spark * 0.5})`, 1.2);
      line(ctx, sx + r * 0.55, sy - r * 0.55, sx - r * 0.55, sy + r * 0.55, `rgba(255,244,210,${spark * 0.5})`, 1.2);
    }
    ctx.restore();
  }
  if (state.rugSearched) {
    // Corner flipped back where the key was.
    ctx.beginPath();
    ctx.moveTo(452, 592); ctx.lineTo(508, 568); ctx.lineTo(516, 604); ctx.closePath();
    ctx.fillStyle = '#7a3a34';
    ctx.fill();
  }
}

function drawPlant(ctx) {
  shadow(ctx, 866, 608, 56, 11, 0.48);
  bevel(ctx, 830, 548, 62, 54, '#7d4634', 4, 'rgba(255,210,180,0.3)');
  ctx.fillStyle = 'rgba(255,200,160,0.16)';
  ctx.fillRect(834, 552, 8, 46);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(880, 552, 8, 46);
  box(ctx, 824, 540, 74, 14, '#7d4634', 3);
  ctx.strokeStyle = '#33543a';
  ctx.lineWidth = 5;
  const r = rand(19);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.5;
    const len = 62 + r() * 44;
    const ex = 861 + Math.cos(a) * len;
    const ey = 544 + Math.sin(a) * len;
    ctx.beginPath();
    ctx.moveTo(861, 544);
    ctx.quadraticCurveTo(861 + Math.cos(a) * len * 0.5, 544 + Math.sin(a) * len * 0.7, ex, ey + 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ex, ey + 16, 13, 6, a + 0.7, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#3f6b47' : '#2f5238';
    ctx.fill();
  }
}

function drawSafe(ctx, state) {
  const x = 902; const y = 438;
  shadow(ctx, x + 86, y + 170, 98, 14, 0.55);
  bevel(ctx, x, y, 158, 164, '#2b3844', 10, 'rgba(200,230,240,0.30)');
  const steel = ctx.createLinearGradient(x, y, x + 158, y + 164);
  steel.addColorStop(0, '#3a4a57');
  steel.addColorStop(0.5, '#2c3944');
  steel.addColorStop(1, '#1a242e');
  rr(ctx, x + 10, y + 10, 138, 144, 8);
  ctx.fillStyle = steel;
  ctx.fill();
  ctx.fillStyle = 'rgba(220,235,245,0.16)';
  ctx.fillRect(x + 14, y + 12, 130, 3);
  // Brushed-steel streaks and a diagonal reflection.
  const brush = rand(31);
  for (let i = 0; i < 26; i++) {
    const by = y + 14 + brush() * 136;
    line(ctx, x + 14, by, x + 144, by, `rgba(220,235,245,${0.03 + brush() * 0.05})`, 1);
  }
  ctx.save();
  rr(ctx, x + 10, y + 10, 138, 144, 8);
  ctx.clip();
  ctx.fillStyle = 'rgba(220,235,245,0.07)';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 154); ctx.lineTo(x + 96, y + 10); ctx.lineTo(x + 126, y + 10);
  ctx.lineTo(x + 64, y + 154); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Corner rivets.
  for (const [rx, ry] of [[x + 18, y + 18], [x + 140, y + 18], [x + 18, y + 146], [x + 140, y + 146]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#9aa4ab';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx - 1.2, ry - 1.2, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#e6eef4';
    ctx.fill();
  }
  if (state.safeOpen) {
    box(ctx, x + 22, y + 22, 92, 120, '#0b1118', 6);
    // Door swung open to the right.
    ctx.save();
    ctx.translate(x + 128, y + 14);
    ctx.transform(0.42, 0, 0, 1, 0, 0);
    box(ctx, 0, 0, 120, 136, '#33424e', 8);
    ctx.strokeStyle = 'rgba(201,163,92,0.35)';
    ctx.lineWidth = 2;
    rr(ctx, 8, 8, 104, 120, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(60, 68, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#1c262e';
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.stroke();
    ctx.restore();
    // Hinges on the swung door's edge.
    box(ctx, x + 124, y + 34, 8, 22, '#9aa4ab', 3);
    box(ctx, x + 124, y + 108, 8, 22, '#9aa4ab', 3);
    text(ctx, 'open', x + 68, y + 82, 16, 'rgba(127,216,164,0.9)', 'center', '700', 'Arial, sans-serif');
    return;
  }
  // Dial with tick marks and a red index line.
  const cx = x + 79; const cy = y + 76;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#141d24';
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const big = i % 5 === 0;
    line(ctx, cx + Math.sin(a) * (big ? 34 : 39), cy - Math.cos(a) * (big ? 34 : 39),
      cx + Math.sin(a) * 44, cy - Math.cos(a) * 44, 'rgba(232,220,192,0.8)', big ? 3 : 1.6);
  }
  const pointer = (state.dial[0] / 40) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(pointer) * 38, cy - Math.cos(pointer) * 38, '#e08a7a', 4);
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fillStyle = BRASS;
  ctx.fill();
  text(ctx, 'SAFE', cx, y + 24, 13, 'rgba(232,220,192,0.75)', 'center', '700', 'Arial, sans-serif');
  text(ctx, state.dial.join(' · '), cx, y + 140, 16, PAPER, 'center', '700', 'Arial, sans-serif');
}

function drawKeypad(ctx, state, t) {
  const x = 986; const y = 248;
  shadow(ctx, x + 42, y + 124, 46, 9, 0.45);
  if (state.fuseIn) glowPool(ctx, x + 36, y + 40, 86, 'rgba(127,216,180,A)', 0.20);
  bevel(ctx, x, y, 72, 118, '#26333e', 8, 'rgba(200,230,240,0.28)');
  const lit = state.fuseIn;
  box(ctx, x + 9, y + 9, 54, 26, lit ? (state.keypadDone ? '#1e4630' : '#274b5e') : '#0a0f14', 4);
  text(ctx, lit ? (state.keypadDone ? 'OPEN' : '----') : '····', x + 36, y + 23, 15,
    lit ? (state.keypadDone ? '#7fd8a4' : '#bfe0f2') : '#39434c', 'center', '700', 'Arial, sans-serif');
  for (let rI = 0; rI < 3; rI++) {
    for (let cI = 0; cI < 3; cI++) {
      const bx = x + 11 + cI * 18;
      const by = y + 44 + rI * 20;
      bevel(ctx, bx, by, 15, 16, lit ? '#3d505f' : '#232d36', 3, 'rgba(220,240,250,0.35)');
      text(ctx, String(rI * 3 + cI + 1), bx + 7.5, by + 8.5, 10,
        lit ? PAPER : '#4a565f', 'center', '700', 'Arial, sans-serif');
    }
  }
  box(ctx, x + 29, y + 104, 15, 11, lit ? '#33424e' : '#232d36', 3);
  text(ctx, '0', x + 36.5, y + 110, 9, lit ? PAPER : '#4a565f', 'center', '700', 'Arial, sans-serif');
  if (lit && !state.keypadDone && Math.sin(t / 420) > 0) {
    ctx.beginPath();
    ctx.arc(x + 62, y + 16, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd98a';
    ctx.fill();
  }
}

function drawDoor(ctx, state, t) {
  const x = 1082; const y = 96; const w = 168; const h = 514;
  shadow(ctx, x + w / 2, y + h + 12, w * 0.62, 13, 0.5);
  bevel(ctx, x - 12, y - 12, w + 24, h + 18, '#241a10', 6);
  woodGrain(ctx, x - 12, y - 12, w + 24, 14, 77, 0.2);
  // Light leaking under the door — someone, or something, beyond.
  const leak = ctx.createLinearGradient(0, y + h - 6, 0, y + h + 16);
  leak.addColorStop(0, 'rgba(255,220,160,0.5)');
  leak.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = leak;
  ctx.fillRect(x + 4, y + h - 4, w - 8, 20);
  if (state.escaped) {
    // Open doorway: rain-lit street beyond.
    grad(ctx, x, y, w, h, [[0, '#274b66'], [0.6, '#3d6a8a'], [1, '#16283a']]);
    ctx.beginPath();
    ctx.arc(x + 118, y + 66, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#e8f0f6';
    ctx.fill();
    const r = rand(53);
    for (let i = 0; i < 40; i++) {
      const rx = x + r() * w;
      const ry = y + ((r() * h + t / 5) % h);
      line(ctx, rx, ry, rx - 3, ry + 14, 'rgba(210,228,242,0.55)', 1.4);
    }
    ctx.fillStyle = 'rgba(255,226,170,0.20)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 40, y + 190); ctx.lineTo(x + w, y + 190);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    // The door itself, swung open toward the viewer: a narrow foreshortened
    // slab with panel moulding and knob, clear of the keypad beside it.
    ctx.save();
    ctx.translate(x - 2, y);
    ctx.transform(0.2, 0.03, 0, 1, 0, 0);
    const slab = ctx.createLinearGradient(-150, 0, 0, 0);
    slab.addColorStop(0, '#1d140e');
    slab.addColorStop(1, '#3d2b1d');
    rr(ctx, -150, 0, 150, h, 4);
    ctx.fillStyle = slab;
    ctx.fill();
    for (const py of [26, 196, 366]) {
      ctx.strokeStyle = 'rgba(201,163,92,0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(-128, py, 106, 138);
    }
    ctx.beginPath();
    ctx.arc(-24, 292, 15, 0, Math.PI * 2);
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.restore();
    line(ctx, x - 2, y, x - 2, y + h, 'rgba(255,226,170,0.5)', 3);
    return;
  }
  grad(ctx, x, y, w, h, [[0, '#43301f'], [1, '#2b1e14']]);
  // Vertical wood grain down the door stiles.
  ctx.save();
  rr(ctx, x, y, w, h, 4);
  ctx.clip();
  const dr = rand(97);
  for (let i = 0; i < 26; i++) {
    const gx = x + 6 + dr() * (w - 12);
    ctx.beginPath();
    ctx.moveTo(gx, y);
    for (let gy = y; gy <= y + h; gy += 64) ctx.lineTo(gx + Math.sin(gy / 71 + i) * 2.4, gy);
    ctx.strokeStyle = i % 3 ? 'rgba(0,0,0,0.16)' : 'rgba(255,214,160,0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.10)';
  ctx.fillRect(x, y, 5, h);
  ctx.restore();
  for (const py of [y + 26, y + 196, y + 366]) {
    // Recessed panel: dark inside, lit top edge.
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    ctx.fillRect(x + 27, py + 7, w - 54, 124);
    ctx.fillStyle = 'rgba(255,220,170,0.13)';
    ctx.fillRect(x + 27, py + 7, w - 54, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 20, py, w - 40, 138);
    ctx.strokeStyle = 'rgba(201,163,92,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 27, py + 7, w - 54, 124);
  }
  text(ctx, '9', x + w / 2, y + 62, 44, BRASS, 'center', '700');
  // Handle on a brass escutcheon plate, iron keyhole below it, and the
  // three lock lamps on their own dark plaque so labels never collide
  // with the handle or the panel moulding.
  box(ctx, x + 13, y + 272, 26, 84, '#241a10', 8);
  ctx.strokeStyle = 'rgba(201,163,92,0.55)';
  ctx.lineWidth = 1.6;
  rr(ctx, x + 13, y + 272, 26, 84, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 26, y + 292, 13, 0, Math.PI * 2);
  const knob = ctx.createRadialGradient(x + 21, y + 287, 2, x + 26, y + 292, 14);
  knob.addColorStop(0, '#f2d9a0');
  knob.addColorStop(1, '#8a6c34');
  ctx.fillStyle = knob;
  ctx.fill();
  box(ctx, x + 18, y + 318, 16, 30, state.ironUnlocked ? '#2c6e4a' : '#8e2f2a', 5);
  ctx.beginPath();
  ctx.arc(x + 26, y + 329, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#14100b';
  ctx.fill();
  ctx.fillRect(x + 24.4, y + 329, 3.2, 8);
  box(ctx, x + 46, y + 274, 114, 52, 'rgba(13,17,23,0.88)', 9);
  ctx.strokeStyle = 'rgba(201,163,92,0.4)';
  ctx.lineWidth = 1.4;
  rr(ctx, x + 46, y + 274, 114, 52, 9);
  ctx.stroke();
  const lamps = [
    ['drawer', state.drawerOpen],
    ['safe', state.safeOpen],
    ['door', state.keypadDone && state.ironUnlocked],
  ];
  lamps.forEach(([name, done], i) => {
    const lx = x + 65 + i * 38;
    ctx.beginPath();
    ctx.arc(lx, y + 292, 11, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#2c6e4a' : '#3a2020';
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, done ? '✓' : '✕', lx, y + 293, 13, done ? '#b8f0cc' : '#e08a7a', 'center', '700', 'Arial, sans-serif');
    text(ctx, name, lx, y + 315, 10, 'rgba(232,220,192,0.85)', 'center', '600', 'Arial, sans-serif');
  });
}

export function drawItemIcon(ctx, item, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (item === 'brassKey' || item === 'ironKey') {
    const color = item === 'brassKey' ? BRASS : '#aeb8bf';
    ctx.beginPath();
    ctx.arc(-13, 0, 10, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.stroke();
    line(ctx, -4, 0, 24, 0, color, 6);
    line(ctx, 16, 0, 16, 10, color, 6);
    line(ctx, 24, 0, 24, 13, color, 6);
  } else if (item === 'screwdriver') {
    ctx.rotate(-0.6);
    box(ctx, -26, -6, 26, 12, '#8e2f2a', 6);
    line(ctx, 0, 0, 28, 0, '#c8d2d8', 5);
    line(ctx, 28, 0, 34, 0, '#8fa0a8', 8);
  } else if (item === 'note') {
    ctx.rotate(-0.08);
    box(ctx, -20, -24, 40, 48, PAPER, 3);
    ctx.strokeStyle = 'rgba(58,44,28,0.7)';
    for (let i = 0; i < 4; i++) line(ctx, -13, -13 + i * 10, 13 - (i === 3 ? 10 : 0), -13 + i * 10, 'rgba(58,44,28,0.65)', 2.4);
  } else if (item === 'fuse') {
    box(ctx, -26, -9, 52, 18, '#cfe3d8', 9);
    box(ctx, -30, -7, 9, 14, '#9aa4ab', 3);
    box(ctx, 21, -7, 9, 14, '#9aa4ab', 3);
    line(ctx, -20, 0, 20, 0, '#7a4a2b', 3);
  }
  ctx.restore();
}

function drawChrome(ctx, state, ui) {
  // Top bar: title, lock pips, timer, buttons. Brass rule underneath.
  grad(ctx, 0, 0, W, 54, [[0, '#1a242e'], [0.6, '#111922'], [1, '#0a1016']]);
  ctx.fillStyle = 'rgba(201,163,92,0.55)';
  ctx.fillRect(0, 52, W, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 54, W, 3);
  text(ctx, "ROOM 9 — THE CLOCKMAKER'S STUDY", 23, 29, 21, 'rgba(0,0,0,0.7)', 'left', '700');
  text(ctx, "ROOM 9 — THE CLOCKMAKER'S STUDY", 22, 28, 21, PAPER, 'left', '700');
  const beaten = locksBeaten(state);
  for (let i = 0; i < 3; i++) {
    const lx = 520 + i * 34;
    ctx.beginPath();
    ctx.arc(lx, 27, 12, 0, Math.PI * 2);
    ctx.fillStyle = i < beaten ? '#2c6e4a' : '#26313a';
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, i < beaten ? '✓' : String(i + 1), lx, 28, 14, i < beaten ? '#b8f0cc' : PAPER, 'center', '700', 'Arial, sans-serif');
  }
  text(ctx, `${beaten} / 3 locks`, 636, 28, 15, 'rgba(232,220,192,0.8)', 'left', '600', 'Arial, sans-serif');
  const secs = Math.floor(((state.finishedAt || ui.now) - state.startedAt) / 1000);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, clock, 798, 28, 19, PAPER, 'center', '700', 'Arial, sans-serif');
  for (const b of ui.buttons) {
    const hot = ui.hoverButton === b.id;
    if (hot) glowPool(ctx, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.72, 'rgba(255,217,138,A)', 0.22);
    bevel(ctx, b.x, b.y, b.w, b.h, hot ? '#3d505f' : '#22303b', 8, 'rgba(220,240,250,0.30)');
    ctx.strokeStyle = hot ? BRASS : 'rgba(201,163,92,0.45)';
    ctx.lineWidth = 1.6;
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.stroke();
    const label = b.id === 'lamp' ? (state.lampOn === false ? 'LAMP OFF' : 'LAMP (L)') : b.label;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, label.length > 8 ? 13 : 15,
      b.id === 'lamp' && state.lampOn === false ? '#9fc4e0' : PAPER, 'center', '700', 'Arial, sans-serif');
  }
  // Message strip: a brass-edged plaque floating over the floorboards.
  grad(ctx, 0, 606, W, 42, [[0, 'rgba(8,11,16,0.55)'], [1, 'rgba(8,11,16,0.88)']]);
  ctx.font = '600 18.5px italic Georgia, serif';
  const mw = Math.min(ctx.measureText(state.message).width + 64, W - 80);
  shadow(ctx, W / 2, 642, mw / 2, 8, 0.5);
  bevel(ctx, W / 2 - mw / 2, 608, mw, 38, 'rgba(13,19,26,0.94)', 9, 'rgba(255,226,170,0.35)');
  ctx.strokeStyle = 'rgba(201,163,92,0.65)';
  ctx.lineWidth = 1.6;
  rr(ctx, W / 2 - mw / 2, 608, mw, 38, 9);
  ctx.stroke();
  text(ctx, state.message, W / 2, 628, 18.5, 'rgba(0,0,0,0.8)', 'center', '600', 'italic Georgia, serif');
  text(ctx, state.message, W / 2, 627, 18.5, '#f4ead0', 'center', '600', 'italic Georgia, serif');
  // Inventory bar: dark wood-and-steel tray with a brass rule.
  grad(ctx, 0, 648, W, 72, [[0, '#1b2630'], [0.5, '#121b23'], [1, '#0a0f15']]);
  woodGrain(ctx, 0, 648, W, 72, 99, 0.10);
  line(ctx, 0, 648, W, 648, 'rgba(201,163,92,0.65)', 2.2);
  line(ctx, 0, 651, W, 651, 'rgba(0,0,0,0.55)', 1.6);
  text(ctx, 'INVENTORY', 22, 680, 14, 'rgba(232,220,192,0.65)', 'left', '700', 'Arial, sans-serif');
  text(ctx, 'click item, then click target', 22, 702, 12,
    'rgba(232,220,192,0.42)', 'left', '400', 'Arial, sans-serif');
  text(ctx, 'click again / Esc = put away', 196, 702, 12,
    'rgba(232,220,192,0.42)', 'left', '400', 'Arial, sans-serif');
  ui.slots = [];
  for (let i = 0; i < 5; i++) {
    const sx = 368 + i * 124;
    const item = state.inventory[i];
    const selected = item && state.selected === item;
    if (selected) glowPool(ctx, sx + 56, 684, 86, 'rgba(255,217,138,A)', 0.34);
    // Inset slot: dark well, lit bottom edge, brass rim.
    const slotGrad = ctx.createLinearGradient(0, 654, 0, 714);
    slotGrad.addColorStop(0, selected ? '#4a3d22' : '#0d141b');
    slotGrad.addColorStop(1, selected ? '#5e4c28' : '#1e2a34');
    rr(ctx, sx, 654, 112, 60, 9);
    ctx.fillStyle = slotGrad;
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(201,163,92,0.45)';
    ctx.lineWidth = selected ? 3 : 1.6;
    rr(ctx, sx, 654, 112, 60, 9);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 2;
    rr(ctx, sx + 3, 657, 106, 54, 7);
    ctx.stroke();
    if (item) {
      shadow(ctx, sx + 58, 692, 34, 6, 0.4);
      drawItemIcon(ctx, item, sx + 56, 674, 0.78);
      text(ctx, ITEMS[item].name, sx + 56, 703, 12.5, PAPER, 'center', '700', 'Arial, sans-serif');
      text(ctx, String(i + 1), sx + 12, 666, 11, 'rgba(232,220,192,0.55)', 'center', '700', 'Arial, sans-serif');
      ui.slots.push({ item, x: sx, y: 654, w: 112, h: 60 });
    } else {
      text(ctx, '·', sx + 56, 684, 20, 'rgba(232,220,192,0.25)', 'center');
    }
  }
  if (state.selected) {
    glowPool(ctx, 1131, 684, 170, 'rgba(255,217,138,A)', 0.20);
    bevel(ctx, 1000, 654, 262, 60, '#4a3d22', 9, 'rgba(255,240,200,0.45)');
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 2;
    rr(ctx, 1000, 654, 262, 60, 9);
    ctx.stroke();
    text(ctx, `SELECTED: ${ITEMS[state.selected].name}`, 1014, 676, 15, '#ffd98a', 'left', '700', 'Arial, sans-serif');
    text(ctx, 'click item again or press Esc to put away', 1014, 698, 12,
      'rgba(255,217,138,0.75)', 'left', '400', 'Arial, sans-serif');
  } else {
    text(ctx, 'no item selected', 1004, 684, 14,
      'rgba(232,220,192,0.4)', 'left', '400', 'italic Georgia, serif');
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(4,7,11,0.68)';
  ctx.fillRect(0, 54, W, 594);
  shadow(ctx, x + w / 2, y + h + 16, w * 0.55, 18, 0.6);
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#24333f');
  body.addColorStop(0.5, '#18242e');
  body.addColorStop(1, '#101922');
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,163,92,0.28)';
  ctx.lineWidth = 1.2;
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 10);
  ctx.stroke();
  // Title rule with a center diamond.
  line(ctx, x + 40, y + 54, x + w / 2 - 14, y + 54, 'rgba(201,163,92,0.5)', 1.6);
  line(ctx, x + w / 2 + 14, y + 54, x + w - 40, y + 54, 'rgba(201,163,92,0.5)', 1.6);
  ctx.save();
  ctx.translate(x + w / 2, y + 54);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = BRASS;
  ctx.fillRect(-4.5, -4.5, 9, 9);
  ctx.restore();
  text(ctx, title, x + w / 2, y + 35, 23, 'rgba(0,0,0,0.7)', 'center', '700');
  text(ctx, title, x + w / 2, y + 34, 23, PAPER, 'center', '700');
}

function drawDialOverlay(ctx, state, ui) {
  const x = 390; const y = 152; const w = 500; const h = 366;
  panel(ctx, x, y, w, h, 'THE SAFE DIAL');
  text(ctx, 'Three dials, 0–39. The painting knows the numbers.', x + w / 2, y + 66, 15.5,
    'rgba(232,220,192,0.8)', 'center', '400', 'italic Georgia, serif');
  ui.dialButtons = [];
  state.dial.forEach((value, i) => {
    const cx = x + 110 + i * 140;
    const cy = y + 168;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fillStyle = '#10181f';
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      line(ctx, cx + Math.sin(a) * 46, cy - Math.cos(a) * 46,
        cx + Math.sin(a) * 53, cy - Math.cos(a) * 53, 'rgba(232,220,192,0.55)', k % 5 ? 1.4 : 2.6);
    }
    const a = (value / 40) * Math.PI * 2;
    line(ctx, cx, cy, cx + Math.sin(a) * 44, cy - Math.cos(a) * 44, '#e08a7a', 4);
    // Dark hub behind the number so the needle never strikes through it.
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#10181f';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,163,92,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, String(value), cx, cy + 2, 30, PAPER, 'center', '700', 'Arial, sans-serif');
    for (const [label, delta, bx] of [['−', -1, cx - 62], ['+', 1, cx + 34]]) {
      box(ctx, bx, cy + 66, 28, 28, ui.hoverButton === `dial${i}${delta}` ? '#33424e' : '#232f39', 7);
      text(ctx, label, bx + 14, cy + 81, 19, PAPER, 'center', '700', 'Arial, sans-serif');
      ui.dialButtons.push({ index: i, delta, x: bx, y: cy + 66, w: 28, h: 28, id: `dial${i}${delta}` });
    }
  });
  box(ctx, x + w / 2 - 84, y + h - 58, 168, 42, '#2c6e4a', 10);
  text(ctx, 'PULL OPEN', x + w / 2, y + h - 36, 18, '#eafff2', 'center', '700', 'Arial, sans-serif');
  ui.dialButtons.push({ open: true, x: x + w / 2 - 84, y: y + h - 58, w: 168, h: 42, id: 'dialOpen' });
  text(ctx, '← → turn · Tab next dial · Enter open · Esc close', x + w / 2, y + h - 76, 12.5,
    'rgba(232,220,192,0.55)', 'center', '400', 'Arial, sans-serif');
}

function drawKeypadOverlay(ctx, state, ui) {
  const x = 490; const y = 140; const w = 300; const h = 420;
  panel(ctx, x, y, w, h, 'DOOR KEYPAD');
  box(ctx, x + 40, y + 62, w - 80, 52, '#0e2a1c', 8);
  const shown = (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
  text(ctx, shown, x + w / 2, y + 89, 30, '#7fd8a4', 'center', '700', 'Arial, sans-serif');
  ui.keyButtons = [];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
  keys.forEach((key, i) => {
    const bx = x + 40 + (i % 3) * 76;
    const by = y + 132 + Math.floor(i / 3) * 58;
    const fill = key === 'E' ? '#2c6e4a' : key === 'C' ? '#5e2f28' : '#26333e';
    box(ctx, bx, by, 68, 50, ui.hoverButton === `key${key}` ? '#3a4c5a' : fill, 9);
    text(ctx, key === 'E' ? '⏎' : key, bx + 34, by + 26, 22, PAPER, 'center', '700', 'Arial, sans-serif');
    ui.keyButtons.push({ key, x: bx, y: by, w: 68, h: 50, id: `key${key}` });
  });
  text(ctx, 'type digits · Enter submits · Esc closes', x + w / 2, y + h - 22, 12.5,
    'rgba(232,220,192,0.55)', 'center', '400', 'Arial, sans-serif');
}

function drawNoteOverlay(ctx, state) {
  const x = 440; const y = 190; const w = 400; const h = 280;
  panel(ctx, x, y, w, h, 'TORN NOTE');
  ctx.save();
  ctx.translate(x + w / 2, y + 158);
  ctx.rotate(-0.02);
  box(ctx, -150, -78, 300, 156, PAPER, 4);
  text(ctx, '"What the painting hides,', 0, -34, 20, '#3a2c1c', 'center', '600', 'italic Georgia, serif');
  text(ctx, 'the safe remembers."', 0, -4, 20, '#3a2c1c', 'center', '600', 'italic Georgia, serif');
  text(ctx, '— E.', 96, 42, 19, '#3a2c1c', 'center', '600', 'italic Georgia, serif');
  ctx.restore();
  text(ctx, 'click anywhere to put it away', x + w / 2, y + h - 24, 13,
    'rgba(232,220,192,0.6)', 'center', '400', 'Arial, sans-serif');
}

function drawPaintingOverlay(ctx) {
  const x = 410; const y = 180; const w = 460; const h = 300;
  panel(ctx, x, y, w, h, 'BEHIND THE PAINTING');
  box(ctx, x + 40, y + 70, w - 80, 140, '#233039', 6);
  text(ctx, '12 — 4 — 27', x + w / 2, y + 132, 52, '#d8c9a3', 'center', '700');
  text(ctx, 'scratched into the plaster, deep enough to outlive paint', x + w / 2, y + 182, 14.5,
    'rgba(216,201,163,0.7)', 'center', '400', 'italic Georgia, serif');
  text(ctx, 'click anywhere to step back', x + w / 2, y + h - 26, 13,
    'rgba(232,220,192,0.6)', 'center', '400', 'Arial, sans-serif');
}

function drawHelpOverlay(ctx) {
  const x = 350; const y = 96; const w = 580; const h = 500;
  panel(ctx, x, y, w, h, 'HOW TO ESCAPE');
  const lines = [
    'One room, three locks: the desk drawer, the safe,',
    'and the door itself (iron key + keypad).',
    '',
    'Click anything to examine it. Items you find go to',
    'the inventory — click an item to select it, then click',
    'where to use it. Click it again or press Esc to put',
    'it away. Keys 1–5 select items too.',
    '',
    'Every clue is in plain sight: a stopped clock, a torn',
    'note, numbers scratched behind a painting.',
    '',
    'Click the desk lamp (or press L) to kill the light —',
    'the storm outside shows things the lamp hides.',
    '',
    'H asks for a hint, but only once the room has stalled.',
    'R restarts. M mutes the rain.',
  ];
  lines.forEach((s, i) => text(ctx, s, x + w / 2, y + 80 + i * 24, 17.5,
    'rgba(240,230,204,0.92)', 'center', '400', 'Georgia, serif'));
  text(ctx, 'click anywhere to close', x + w / 2, y + h - 26, 13,
    'rgba(232,220,192,0.6)', 'center', '400', 'Arial, sans-serif');
}

function drawWinOverlay(ctx, state) {
  const secs = Math.floor((state.finishedAt - state.startedAt) / 1000);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const x = 390; const y = 210; const w = 500; const h = 270;
  panel(ctx, x, y, w, h, 'YOU ARE OUT');
  text(ctx, 'Three locks, one stopped clock, and a key', x + w / 2, y + 92, 18, PAPER, 'center', '400', 'italic Georgia, serif');
  text(ctx, 'hidden where E. always hides them: low.', x + w / 2, y + 120, 18, PAPER, 'center', '400', 'italic Georgia, serif');
  text(ctx, `escaped in ${clock} · ${state.moves} clicks`, x + w / 2, y + 168, 19, '#ffd98a', 'center', '700', 'Arial, sans-serif');
  box(ctx, x + w / 2 - 110, y + h - 66, 220, 44, '#2c6e4a', 10);
  text(ctx, 'PLAY AGAIN (R)', x + w / 2, y + h - 43, 17, '#eafff2', 'center', '700', 'Arial, sans-serif');
}

export function drawRoom(ctx, state, ui) {
  const t = ui.now;
  const lampOn = state.lampOn !== false;
  const flash = lightningAt(t - state.startedAt).level;
  ctx.save();
  if (state.shake > 0) ctx.translate(Math.sin(t / 18) * 5 * state.shake, 0);
  drawWalls(ctx, t, lampOn, flash);
  drawCurtainShadow(ctx, t, flash, lampOn);
  drawWindow(ctx, t, flash);
  drawClock(ctx, t);
  drawPainting(ctx, state);
  drawBooks(ctx);
  drawFuseBox(ctx, state);
  drawRug(ctx, state, t, lampOn);
  drawDesk(ctx, state, t);
  drawPlant(ctx);
  drawSafe(ctx, state);
  drawKeypad(ctx, state, t);
  drawDoor(ctx, state, t);
  // Brass glints travelling the room: tieback, safe dial hub, door knob
  // each catch the light in turn on a slow rotation.
  const glintPoints = [[206, 250], [981, 514], [1108, 388], [344, 538]];
  glintPoints.forEach(([gx, gy], i) => {
    const cycle = ((t + i * 2600) % 10400) / 10400;
    const spark = Math.max(0, Math.sin(cycle * Math.PI * 2 - Math.PI / 2)) ** 10;
    if (spark > 0.04 && (lampOn || flash > 0.1)) {
      const r = 3 + spark * 8;
      glowPool(ctx, gx, gy, 22, 'rgba(255,230,170,A)', spark * 0.38);
      line(ctx, gx - r, gy, gx + r, gy, `rgba(255,244,210,${spark * 0.9})`, 1.6);
      line(ctx, gx, gy - r, gx, gy + r, `rgba(255,244,210,${spark * 0.9})`, 1.6);
    }
  });
  // Dust in the lamp cone (only while it burns), then corner occlusion.
  if (lampOn) dustMotes(ctx, t);
  ambientOcclusion(ctx);
  if (!lampOn) {
    // Lamp dead: blue darkness, thinner near the window, deep at the door.
    const dark = ctx.createLinearGradient(0, 0, W, 0);
    dark.addColorStop(0, 'rgba(6,12,22,0.34)');
    dark.addColorStop(0.4, 'rgba(4,8,16,0.55)');
    dark.addColorStop(1, 'rgba(2,5,10,0.68)');
    ctx.fillStyle = dark;
    ctx.fillRect(0, 54, W, 594);
    // Moon shaft and the keypad's own glow survive the dark.
    const shaft = ctx.createLinearGradient(60, 120, 430, 560);
    shaft.addColorStop(0, `rgba(165,200,235,${0.13 + flash * 0.18})`);
    shaft.addColorStop(1, 'rgba(165,200,235,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(52, 110); ctx.lineTo(190, 110); ctx.lineTo(470, 580); ctx.lineTo(190, 580);
    ctx.closePath();
    ctx.fill();
    glowPool(ctx, 120, 212, 300, 'rgba(150,190,230,A)', 0.20 + flash * 0.4);
    if (state.fuseIn) glowPool(ctx, 1022, 288, 96, 'rgba(127,216,180,A)', 0.30);
    if (!state.rugSearched) {
      // The key's glint still breathes in the dark.
      const spark = Math.max(0, Math.sin((t % 3600) / 3600 * Math.PI * 2 - Math.PI / 2)) ** 6;
      if (spark > 0.03) glowPool(ctx, 452, 583, 30, 'rgba(255,230,170,A)', spark * 0.4);
    }
  }
  if (flash > 0.02) {
    // Lightning wash: cold light raking in from the window side.
    const wash = ctx.createLinearGradient(0, 54, W, 648);
    wash.addColorStop(0, `rgba(198,224,250,${flash * (lampOn ? 0.24 : 0.34)})`);
    wash.addColorStop(0.55, `rgba(170,205,240,${flash * (lampOn ? 0.10 : 0.16)})`);
    wash.addColorStop(1, 'rgba(150,190,230,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 54, W, 594);
    // Window-frame shadows thrown across the floorboards.
    ctx.fillStyle = `rgba(10,18,30,${flash * 0.12})`;
    ctx.beginPath();
    ctx.moveTo(120, 348); ctx.lineTo(134, 348); ctx.lineTo(360, 648); ctx.lineTo(310, 648);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(44, 212); ctx.lineTo(196, 212); ctx.lineTo(520, 648); ctx.lineTo(430, 648);
    ctx.closePath(); ctx.fill();
    if (flash > 0.06) {
      // The figure outside, sharp against the flash, behind the mullions.
      ctx.save();
      rr(ctx, 74, 98, 94, 228, 4);
      ctx.clip();
      ctx.fillStyle = `rgba(196,222,248,${flash * 0.35})`;
      ctx.fillRect(74, 98, 94, 228);
      const a = Math.min(0.94, flash * 1.3);
      for (const [ox, alpha] of [[-4, a * 0.3], [0, a]]) {
        ctx.fillStyle = `rgba(3,7,13,${alpha})`;
        // Head with a wet hat brim, neck, broad coat shoulders tapering
        // to the sill — a person, not a chess pawn.
        ctx.beginPath();
        ctx.ellipse(124 + ox, 184, 17, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(124 + ox, 168, 19, 4, -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(124 + ox - 38, 326);
        ctx.quadraticCurveTo(124 + ox - 36, 262, 124 + ox - 33, 236);
        ctx.quadraticCurveTo(124 + ox - 30, 216, 124 + ox - 13, 208);
        ctx.lineTo(124 + ox - 7, 198);
        ctx.lineTo(124 + ox + 7, 198);
        ctx.lineTo(124 + ox + 13, 208);
        ctx.quadraticCurveTo(124 + ox + 30, 216, 124 + ox + 33, 236);
        ctx.quadraticCurveTo(124 + ox + 36, 262, 124 + ox + 38, 326);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      line(ctx, 120, 98, 120, 326, '#05080d', 6);
      line(ctx, 44, 212, 196, 212, '#05080d', 6);
    }
  }
  // Color grade: teal shadows, warm highlights, gentle top falloff.
  const grade = ctx.createLinearGradient(0, 54, W, 648);
  grade.addColorStop(0, 'rgba(255,190,110,0.07)');
  grade.addColorStop(0.5, 'rgba(40,90,100,0.05)');
  grade.addColorStop(1, 'rgba(20,50,80,0.10)');
  ctx.fillStyle = grade;
  ctx.fillRect(0, 54, W, 594);
  // Vignette for unease.
  const vig = ctx.createRadialGradient(W / 2, 350, 300, W / 2, 350, 840);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.72, 'rgba(0,0,0,0.18)');
  vig.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 54, W, 594);
  // Hover outline + label on the hotspot under the mouse.
  if (ui.hover && !state.overlay) {
    const h = ui.hover;
    glowPool(ctx, h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) * 0.72, 'rgba(255,217,138,A)', 0.16);
    ctx.strokeStyle = 'rgba(255,217,138,0.9)';
    ctx.lineWidth = 2.4;
    rr(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 10);
    ctx.stroke();
    ctx.font = '700 15px Arial, sans-serif';
    const tw = ctx.measureText(h.label).width + 22;
    const lx = Math.min(Math.max(ui.mouse.x - tw / 2, 8), W - tw - 8);
    const ly = Math.max(ui.mouse.y - 44, 62);
    box(ctx, lx, ly, tw, 28, 'rgba(11,14,20,0.92)', 8);
    text(ctx, h.label, lx + tw / 2, ly + 15, 15, '#ffd98a', 'center', '700', 'Arial, sans-serif');
  }
  ctx.restore();
  drawChrome(ctx, state, ui);
  if (state.overlay === 'dial') drawDialOverlay(ctx, state, ui);
  else if (state.overlay === 'keypad') drawKeypadOverlay(ctx, state, ui);
  else if (state.overlay === 'note') drawNoteOverlay(ctx, state);
  else if (state.overlay === 'painting') drawPaintingOverlay(ctx);
  else if (state.overlay === 'help') drawHelpOverlay(ctx);
  else if (state.overlay === 'win') drawWinOverlay(ctx, state);
}
