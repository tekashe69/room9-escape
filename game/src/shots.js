// Screenshot poses: ?shot=cover|dial|keypad|storm|win puts the room in a real
// mid-game state (the same flags play sets) so the maker's screenshots show
// the game itself. The four entry shots tell the story in order: lamplit
// room with the rug glinting, the safe dial, the lit keypad, then the lamp
// killed and lightning revealing who stands outside.
import { DIAL_CODE } from './puzzles.js';

export function applyShot(state, name) {
  if (!name) return state;
  const carried = ['brassKey', 'screwdriver', 'note'];
  if (name === 'cover') {
    // Lamplit room, curtains blown by the storm, brass glinting under the
    // rug's edge, two locks beaten and the keypad lit: chain at a glance.
    state.inventory = ['screwdriver', 'note', 'ironKey'];
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.fuseIn = true;
    state.selected = 'ironKey';
    state.message = 'Something brass glints under the rug. The clock stopped at 7:42.';
  } else if (name === 'dial') {
    state.inventory = [...carried];
    state.rugSearched = true;
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.dial = [...DIAL_CODE];
    state.overlay = 'dial';
    state.message = 'Behind the painting: 12 — 4 — 27. Set the three dials, then pull OPEN.';
  } else if (name === 'keypad') {
    state.inventory = [...carried, 'ironKey'];
    state.rugSearched = true;
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.fuseIn = true;
    state.ironUnlocked = true;
    state.keypadEntry = '07';
    state.overlay = 'keypad';
    state.message = 'Four digits. The clock on the wall has shown them since you woke up.';
  } else if (name === 'storm') {
    // Lamp killed, lightning flash: the figure outside the glass, curtains
    // flying, keypad glow and inventory still readable in the dark.
    state.inventory = [...carried, 'ironKey'];
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.fuseIn = true;
    state.lampOn = false;
    state.selected = 'ironKey';
    state.message = 'Click. The lamp dies — and lightning shows who stands outside.';
  } else if (name === 'win') {
    state.inventory = [...carried, 'ironKey'];
    state.rugSearched = true;
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.fuseIn = true;
    state.ironUnlocked = true;
    state.keypadDone = true;
    state.escaped = true;
    state.overlay = 'win';
    state.moves = 23;
    state.finishedAt = state.startedAt + 187000;
    state.message = 'Cold rain, open air. Room 9 keeps its clock; you keep the morning.';
  }
  return state;
}
