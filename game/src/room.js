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

function drawWalls(ctx, t) {
  grad(ctx, 0, 54, W, 512, [[0, '#1d2b33'], [0.7, '#16222a'], [1, '#101a20']]);
  // Faded diamond wallpaper.
  ctx.save();
  ctx.strokeStyle = 'rgba(201,163,92,0.07)';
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
      ctx.fillStyle = 'rgba(201,163,92,0.10)';
      ctx.fill();
    }
  }
  ctx.restore();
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
  // Wainscot and skirting.
  grad(ctx, 0, 470, W, 96, [[0, '#24313a'], [1, '#141e24']]);
  ctx.fillStyle = '#2e3f49';
  ctx.fillRect(0, 466, W, 6);
  for (let x = 24; x < W; x += 128) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.strokeRect(x, 486, 96, 62);
  }
  // Floorboards in shallow perspective.
  grad(ctx, 0, 566, W, 82, [[0, '#3a2a1e'], [1, '#241a12']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  for (let i = 0; i <= 10; i++) line(ctx, i * 140 - 60, 648, i * 128, 566, 'rgba(0,0,0,0.4)', 2);
  line(ctx, 0, 592, W, 592, 'rgba(0,0,0,0.35)', 2);
  line(ctx, 0, 622, W, 622, 'rgba(0,0,0,0.35)', 2);
  // Lamp glow, breathing slightly.
  const flicker = 0.92 + 0.08 * Math.sin(t / 310) * Math.sin(t / 97);
  const glow = ctx.createRadialGradient(150, 380, 10, 150, 380, 430);
  glow.addColorStop(0, `rgba(255,196,110,${0.34 * flicker})`);
  glow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 54, 760, 594);
  // Cold spill from the window.
  const cold = ctx.createRadialGradient(120, 210, 10, 120, 210, 340);
  cold.addColorStop(0, 'rgba(140,180,220,0.20)');
  cold.addColorStop(1, 'rgba(140,180,220,0)');
  ctx.fillStyle = cold;
  ctx.fillRect(0, 54, 560, 500);
}

function drawWindow(ctx, t) {
  box(ctx, 34, 88, 172, 248, '#0d1622', 6);
  ctx.save();
  rr(ctx, 44, 98, 152, 228, 4);
  ctx.clip();
  grad(ctx, 44, 98, 152, 228, [[0, '#12233a'], [1, '#0a1420']]);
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
  // Rain streaks.
  const r = rand(41);
  ctx.strokeStyle = 'rgba(180,205,230,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    const x = 48 + r() * 144;
    const y = 98 + ((r() * 228 + t / 6) % 228);
    line(ctx, x, y, x - 3, y + 13, 'rgba(180,205,230,0.45)', 1.3);
  }
  // Wet-glass sheen, two diagonal reflections.
  ctx.fillStyle = 'rgba(200,222,240,0.07)';
  ctx.beginPath();
  ctx.moveTo(70, 326); ctx.lineTo(150, 98); ctx.lineTo(182, 98); ctx.lineTo(104, 326);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(118, 326); ctx.lineTo(196, 104); ctx.lineTo(196, 150); ctx.lineTo(140, 326);
  ctx.closePath(); ctx.fill();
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
  box(ctx, 26, 332, 188, 12, '#1c262e', 3);
}

function drawClock(ctx) {
  const cx = 288; const cy = 152;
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
  // Pendulum case below, pendulum still.
  box(ctx, cx - 26, cy + 58, 52, 66, '#241a12', 6);
  box(ctx, cx - 19, cy + 65, 38, 52, '#10161c', 4);
  line(ctx, cx, cy + 66, cx + 7, cy + 102, BRASS, 3);
  ctx.beginPath();
  ctx.arc(cx + 7, cy + 106, 8, 0, Math.PI * 2);
  ctx.fillStyle = BRASS;
  ctx.fill();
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
  box(ctx, x, y, w, h, '#3a2a16', 4);
  box(ctx, x + 8, y + 8, w - 16, h - 16, BRASS, 3);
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
  shadow(ctx, x + w / 2, y + h + 8, w * 0.62, 14, 0.42);
  box(ctx, x, y, w, h, '#201812', 4);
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
        box(ctx, bx, top, bw, bh, palette[Math.floor(r() * palette.length)], 2);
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
    box(ctx, x + 6, sy + 76, w - 12, 8, '#31241a', 2);
  }
}

function drawFuseBox(ctx, state) {
  const x = 826; const y = 148;
  box(ctx, x, y, 78, 124, '#26313a', 6);
  box(ctx, x + 8, y + 8, 62, 108, '#1a242e', 4);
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
  shade.addColorStop(0, '#6e241f');
  shade.addColorStop(0.45, '#a83a32');
  shade.addColorStop(1, '#5e1f1a');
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
  ctx.fillStyle = '#f2c98a';
  ctx.fill();
  const flicker = 0.9 + 0.1 * Math.sin(t / 280);
  ctx.beginPath();
  ctx.arc(168, 374, 9, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,224,160,${flicker})`;
  ctx.fill();
  // Light cone spilling onto the desk.
  const spill = ctx.createLinearGradient(0, 372, 0, 446);
  spill.addColorStop(0, `rgba(255,205,130,${0.20 * flicker})`);
  spill.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(142, 370); ctx.lineTo(194, 370); ctx.lineTo(238, 446); ctx.lineTo(102, 446);
  ctx.closePath();
  ctx.fill();
  // Desk body and top, grained and grounded with a floor shadow.
  shadow(ctx, 262, 592, 196, 16, 0.45);
  box(ctx, 88, 428, 348, 18, '#4a3421', 4);
  woodGrain(ctx, 88, 428, 348, 18, 7, 0.22);
  ctx.fillStyle = 'rgba(255,220,170,0.28)';
  ctx.fillRect(90, 429, 344, 2.4);
  box(ctx, 98, 446, 328, 140, '#33241a', 4);
  woodGrain(ctx, 98, 446, 328, 140, 13, 0.13);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(98, 574, 328, 12);
  // Papers, gears, an oil can on top.
  ctx.save();
  ctx.translate(300, 420);
  ctx.rotate(-0.08);
  box(ctx, -52, -8, 104, 16, PAPER, 2);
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
    box(ctx, 262, 478, 164, 72, '#3d2b1d', 4);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.strokeRect(272, 488, 144, 52);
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

function drawRug(ctx, state) {
  ctx.save();
  ctx.translate(602, 592);
  ctx.scale(1, 0.24);
  ctx.beginPath();
  ctx.arc(0, 0, 168, 0, Math.PI * 2);
  ctx.fillStyle = '#5e2622';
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
  if (state.rugSearched) {
    // Corner flipped back where the key was.
    ctx.beginPath();
    ctx.moveTo(452, 592); ctx.lineTo(508, 568); ctx.lineTo(516, 604); ctx.closePath();
    ctx.fillStyle = '#7a3a34';
    ctx.fill();
  }
}

function drawPlant(ctx) {
  shadow(ctx, 861, 606, 52, 10, 0.4);
  box(ctx, 830, 548, 62, 54, '#6e3a2a', 4);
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
  shadow(ctx, x + 79, y + 168, 92, 13, 0.45);
  box(ctx, x, y, 158, 164, '#232d36', 10);
  const steel = ctx.createLinearGradient(x, y, x + 158, y + 164);
  steel.addColorStop(0, '#3a4a57');
  steel.addColorStop(0.5, '#2c3944');
  steel.addColorStop(1, '#1a242e');
  rr(ctx, x + 10, y + 10, 138, 144, 8);
  ctx.fillStyle = steel;
  ctx.fill();
  ctx.fillStyle = 'rgba(220,235,245,0.16)';
  ctx.fillRect(x + 14, y + 12, 130, 3);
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
  box(ctx, x, y, 72, 118, '#1c262e', 8);
  const lit = state.fuseIn;
  box(ctx, x + 9, y + 9, 54, 26, lit ? (state.keypadDone ? '#1e4630' : '#274b5e') : '#0a0f14', 4);
  text(ctx, lit ? (state.keypadDone ? 'OPEN' : '----') : '····', x + 36, y + 23, 15,
    lit ? (state.keypadDone ? '#7fd8a4' : '#bfe0f2') : '#39434c', 'center', '700', 'Arial, sans-serif');
  for (let rI = 0; rI < 3; rI++) {
    for (let cI = 0; cI < 3; cI++) {
      const bx = x + 11 + cI * 18;
      const by = y + 44 + rI * 20;
      box(ctx, bx, by, 15, 16, lit ? '#33424e' : '#232d36', 3);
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
  box(ctx, x - 10, y - 10, w + 20, h + 14, '#171208', 6);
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
  // Top bar: title, lock pips, timer, buttons.
  grad(ctx, 0, 0, W, 54, [[0, '#131a21'], [1, '#0d1319']]);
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
  text(ctx, clock, 830, 28, 19, PAPER, 'center', '700', 'Arial, sans-serif');
  for (const b of ui.buttons) {
    const hot = ui.hoverButton === b.id;
    box(ctx, b.x, b.y, b.w, b.h, hot ? '#33424e' : '#1e2931', 8);
    ctx.strokeStyle = hot ? BRASS : 'rgba(201,163,92,0.45)';
    ctx.lineWidth = 1.6;
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 15, PAPER, 'center', '700', 'Arial, sans-serif');
  }
  // Message strip above the inventory.
  grad(ctx, 0, 606, W, 42, [[0, 'rgba(11,14,20,0.88)'], [1, 'rgba(11,14,20,0.96)']]);
  text(ctx, state.message, W / 2, 627, 18.5, '#f0e6cc', 'center', '600', 'italic Georgia, serif');
  // Inventory bar.
  grad(ctx, 0, 648, W, 72, [[0, '#141c23'], [1, '#0c1117']]);
  line(ctx, 0, 648, W, 648, 'rgba(201,163,92,0.5)', 2);
  text(ctx, 'INVENTORY', 22, 680, 14, 'rgba(232,220,192,0.65)', 'left', '700', 'Arial, sans-serif');
  text(ctx, 'click item, then click target', 22, 702, 12,
    'rgba(232,220,192,0.42)', 'left', '400', 'Arial, sans-serif');
  text(ctx, 'keys 1–5 select · H hint', 196, 702, 12,
    'rgba(232,220,192,0.42)', 'left', '400', 'Arial, sans-serif');
  ui.slots = [];
  for (let i = 0; i < 5; i++) {
    const sx = 368 + i * 124;
    const item = state.inventory[i];
    const selected = item && state.selected === item;
    box(ctx, sx, 654, 112, 60, selected ? '#3a3220' : '#1a242e', 9);
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(201,163,92,0.4)';
    ctx.lineWidth = selected ? 3 : 1.6;
    rr(ctx, sx, 654, 112, 60, 9);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, sx + 56, 674, 0.78);
      text(ctx, ITEMS[item].name, sx + 56, 703, 12.5, PAPER, 'center', '700', 'Arial, sans-serif');
      text(ctx, String(i + 1), sx + 12, 666, 11, 'rgba(232,220,192,0.55)', 'center', '700', 'Arial, sans-serif');
      ui.slots.push({ item, x: sx, y: 654, w: 112, h: 60 });
    } else {
      text(ctx, '·', sx + 56, 684, 20, 'rgba(232,220,192,0.25)', 'center');
    }
  }
  if (state.selected) {
    text(ctx, `using: ${ITEMS[state.selected].name}`, 1004, 684, 15, '#ffd98a', 'left', '700', 'Arial, sans-serif');
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(5,8,12,0.62)';
  ctx.fillRect(0, 54, W, 594);
  box(ctx, x, y, w, h, '#18222b', 14);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 14);
  ctx.stroke();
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
  const x = 350; const y = 130; const w = 580; const h = 430;
  panel(ctx, x, y, w, h, 'HOW TO ESCAPE');
  const lines = [
    'One room, three locks: the desk drawer, the safe,',
    'and the door itself (iron key + keypad).',
    '',
    'Click anything to examine it. Items you find go to',
    'the inventory — click an item to select it, then click',
    'where to use it. Keys 1–5 select items too.',
    '',
    'Every clue is in plain sight: a stopped clock, a torn',
    'note, numbers scratched behind a painting.',
    '',
    'H asks for a hint, but only once the room has stalled.',
    'R restarts. M mutes the rain.',
  ];
  lines.forEach((s, i) => text(ctx, s, x + w / 2, y + 86 + i * 27, 17.5,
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
  ctx.save();
  if (state.shake > 0) ctx.translate(Math.sin(t / 18) * 5 * state.shake, 0);
  drawWalls(ctx, t);
  drawWindow(ctx, t);
  drawClock(ctx);
  drawPainting(ctx, state);
  drawBooks(ctx);
  drawFuseBox(ctx, state);
  drawRug(ctx, state);
  drawDesk(ctx, state, t);
  drawPlant(ctx);
  drawSafe(ctx, state);
  drawKeypad(ctx, state, t);
  drawDoor(ctx, state, t);
  // Vignette for unease.
  const vig = ctx.createRadialGradient(W / 2, 360, 320, W / 2, 360, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 54, W, 594);
  // Hover outline + label on the hotspot under the mouse.
  if (ui.hover && !state.overlay) {
    const h = ui.hover;
    ctx.strokeStyle = 'rgba(255,217,138,0.85)';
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
