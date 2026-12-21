// Room 9 entry point: canvas scaling, mouse and keyboard input, the frame loop.
// Rules live in puzzles.js, drawing in room.js, sound in audio.js.
import {
  HOTSPOTS, ITEMS, hint, interact, newGame, pressKeypad, tryDial, turnDial,
} from './puzzles.js';
import { H, W, drawRoom, lightningAt } from './room.js';
import { applyShot } from './shots.js';
import { play, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = newGame(performance.now());
const shot = new URLSearchParams(location.search).get('shot');
if (shot) state = applyShot(state, shot);

const ui = {
  now: performance.now(),
  mouse: { x: -100, y: -100 },
  hover: null,
  hoverButton: null,
  slots: [],
  dialButtons: [],
  keyButtons: [],
  dialFocus: 0,
  lastThunder: -1,
  buttons: [
    { id: 'lamp', label: 'LAMP (L)', x: 848, y: 10, w: 90, h: 34 },
    { id: 'hint', label: 'HINT (H)', x: 946, y: 10, w: 90, h: 34 },
    { id: 'help', label: 'HELP', x: 1044, y: 10, w: 70, h: 34 },
    { id: 'sound', label: 'SOUND (M)', x: 1122, y: 10, w: 106, h: 34 },
  ],
};

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

// Letterbox the 1280x720 room into any window; input maps back through the same box.
function view() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  return { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
function toRoom(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  const v = view();
  return { x: (px - v.ox) / v.scale, y: (py - v.oy) / v.scale };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function announce() {
  status.textContent = state.message;
}
function act(cue) {
  play(cue);
  announce();
}

function restart() {
  state = newGame(performance.now());
  ui.dialFocus = 0;
  announce();
}

function clickTopButton(id) {
  if (id === 'lamp') act(interact(state, 'lamp', performance.now()));
  else if (id === 'hint') act(hint(state, performance.now()));
  else if (id === 'help') { state.overlay = state.overlay === 'help' ? null : 'help'; act('click'); }
  else if (id === 'sound') {
    const muted = toggleMute();
    state.message = muted ? 'Rain muted.' : 'Rain, lamp hum, and your own footsteps.';
    announce();
  }
}

canvas.addEventListener('mousemove', (event) => {
  ui.mouse = toRoom(event);
  ui.hover = state.overlay ? null : HOTSPOTS.find((h) => inside(ui.mouse, h)) || null;
  const all = [...ui.buttons, ...ui.dialButtons, ...ui.keyButtons];
  const hit = all.find((b) => inside(ui.mouse, b));
  ui.hoverButton = hit ? hit.id : null;
  canvas.style.cursor = ui.hover || hit || ui.slots.some((s) => inside(ui.mouse, s)) ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const p = toRoom(event);
  const now = performance.now();
  const top = ui.buttons.find((b) => inside(p, b));
  if (top) { clickTopButton(top.id); return; }

  if (state.overlay === 'dial') {
    const b = ui.dialButtons.find((d) => inside(p, d));
    if (b?.open) act(tryDial(state, now));
    else if (b) { ui.dialFocus = b.index; act(turnDial(state, b.index, b.delta)); }
    else if (p.y < 152 || p.y > 518) state.overlay = null;
    return;
  }
  if (state.overlay === 'keypad') {
    const b = ui.keyButtons.find((k) => inside(p, k));
    if (b) act(pressKeypad(state, b.key, now));
    else if (p.x < 490 || p.x > 790) state.overlay = null;
    return;
  }
  if (state.overlay === 'win') {
    if (p.x > 530 && p.x < 750 && p.y > 414 && p.y < 458) restart();
    return;
  }
  if (state.overlay) { state.overlay = null; act('click'); return; }

  const slot = ui.slots.find((s) => inside(p, s));
  if (slot) {
    if (slot.item === 'note' && state.selected === 'note') {
      state.overlay = 'note';
      state.message = ITEMS.note.blurb;
    } else {
      state.selected = state.selected === slot.item ? null : slot.item;
      state.message = state.selected
        ? `${ITEMS[slot.item].name} selected — click target to use, click again/Esc to put away.`
        : `${ITEMS[slot.item].name} put away.`;
    }
    act('click');
    return;
  }
  const hotspot = HOTSPOTS.find((h) => inside(p, h));
  if (hotspot) act(interact(state, hotspot.id, now));
});

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key;
  if (key === 'Escape') { state.overlay = null; state.selected = null; return; }
  if (state.overlay === 'dial') {
    if (key === 'Tab') { event.preventDefault(); ui.dialFocus = (ui.dialFocus + 1) % 3; }
    else if (key === 'ArrowLeft' || key === 'ArrowDown') act(turnDial(state, ui.dialFocus, -1));
    else if (key === 'ArrowRight' || key === 'ArrowUp') act(turnDial(state, ui.dialFocus, 1));
    else if (/^[1-3]$/.test(key)) ui.dialFocus = Number(key) - 1;
    else if (key === 'Enter') act(tryDial(state, now));
    return;
  }
  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(key)) act(pressKeypad(state, key, now));
    else if (key === 'Backspace') act(pressKeypad(state, 'C', now));
    else if (key === 'Enter') act(pressKeypad(state, 'E', now));
    return;
  }
  if (state.overlay) { state.overlay = null; return; }
  if (/^[1-5]$/.test(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) {
      state.selected = state.selected === item ? null : item;
      state.message = state.selected
        ? `${ITEMS[item].name} selected — click target to use, click again/Esc to put away.`
        : `${ITEMS[item].name} put away.`;
      act('click');
    }
  } else if (key === 'h' || key === 'H') act(hint(state, now));
  else if (key === 'r' || key === 'R') restart();
  else if (key === 'm' || key === 'M') clickTopButton('sound');
  else if (key === 'l' || key === 'L') clickTopButton('lamp');
});

function frame() {
  ui.now = performance.now();
  const strike = lightningAt(ui.now - state.startedAt);
  if (strike.level > 0.55 && strike.id !== ui.lastThunder) {
    ui.lastThunder = strike.id;
    play('thunder');
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.04);
  const v = view();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(v.scale, 0, 0, v.scale, v.ox, v.oy);
  drawRoom(ctx, state, ui);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
