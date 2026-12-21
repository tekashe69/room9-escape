// Puzzle state and rules for Room 9: three locks chained by clues in plain sight.
// Lock 1: the desk drawer (brass key under the rug) holds a screwdriver and a note.
// Lock 2: the screwdriver frees the painting; the safe combination is scratched behind it.
// Lock 3: the safe holds a fuse and the iron door key; the fuse wakes the door keypad,
// whose code is the time on the stopped wall clock, 07:42.

export const DIAL_CODE = [12, 4, 27];
export const KEYPAD_CODE = '0742';

export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm from the rug. It fits a drawer, not a door.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head, well used. Screws fear it.' },
  note: { name: 'Torn note', blurb: '"What the painting hides, the safe remembers. — E."' },
  fuse: { name: 'Glass fuse', blurb: 'Intact. Something in this room is dead without it.' },
  ironKey: { name: 'Iron door key', blurb: 'Heavy. One of the door\'s three locks is yours now.' },
};

// Clickable regions in the 1280x720 room, in hit-test order (front-most first).
export const HOTSPOTS = [
  { id: 'keypad', label: 'Door keypad', x: 986, y: 248, w: 72, h: 118 },
  { id: 'door', label: 'Locked door — three locks', x: 1082, y: 96, w: 168, h: 514 },
  { id: 'safe', label: 'Wall safe with a dial', x: 902, y: 438, w: 158, h: 164 },
  { id: 'fusebox', label: 'Fuse box', x: 826, y: 148, w: 78, h: 124 },
  { id: 'lamp', label: 'Desk lamp — click to switch (L)', x: 108, y: 322, w: 96, h: 118 },
  { id: 'drawer', label: 'Desk drawer, padlocked', x: 262, y: 478, w: 164, h: 72 },
  { id: 'desk', label: 'Clockmaker\'s desk', x: 88, y: 428, w: 348, h: 176 },
  { id: 'rug', label: 'Worn rug', x: 452, y: 554, w: 300, h: 58 },
  { id: 'painting', label: 'Painting of a lighthouse', x: 430, y: 98, w: 184, h: 168 },
  { id: 'clock', label: 'Stopped wall clock', x: 224, y: 84, w: 128, h: 150 },
  { id: 'books', label: 'Bookshelf', x: 648, y: 104, w: 156, h: 368 },
  { id: 'window', label: 'Rainy window', x: 34, y: 88, w: 172, h: 248 },
  { id: 'plant', label: 'Dusty plant', x: 812, y: 452, w: 96, h: 150 },
];

export function newGame(now = 0) {
  return {
    inventory: [],
    selected: null,
    rugSearched: false,
    drawerOpen: false,
    paintingMoved: false,
    safeOpen: false,
    fuseIn: false,
    keypadDone: false,
    ironUnlocked: false,
    escaped: false,
    lampOn: true,
    overlay: null, // 'dial' | 'keypad' | 'note' | 'painting' | 'help' | 'win'
    dial: [0, 0, 0],
    keypadEntry: '',
    message: 'The door has three locks. The clock stopped at 7:42. Start with what the room shows you.',
    moves: 0,
    startedAt: now,
    lastProgressAt: now,
    finishedAt: 0,
    shake: 0,
  };
}

function say(state, text, sound = 'click') {
  state.message = text;
  return sound;
}

function progress(state, now) {
  state.lastProgressAt = now;
}

function take(state, item, now) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  progress(state, now);
}

function useSelectedOn(state, id, now) {
  const item = state.selected;
  if (!item) return null;
  if (item === 'brassKey' && (id === 'drawer' || id === 'desk')) {
    if (state.drawerOpen) return say(state, 'The drawer is already open.');
    state.drawerOpen = true;
    take(state, 'screwdriver', now);
    take(state, 'note', now);
    state.selected = null;
    return say(state, 'Lock 1 open. Inside: a screwdriver and a torn note. Read the note in your inventory.', 'unlock');
  }
  if (item === 'screwdriver' && id === 'painting') {
    if (state.paintingMoved) { state.overlay = 'painting'; return say(state, 'Behind the painting, scratched into the plaster: 12 — 4 — 27.'); }
    state.paintingMoved = true;
    progress(state, now);
    state.overlay = 'painting';
    return say(state, 'Four screws out. Behind the painting, scratched into the plaster: 12 — 4 — 27.', 'unlock');
  }
  if (item === 'screwdriver' && id === 'fusebox') {
    return say(state, state.fuseIn
      ? 'The fuse box hums. The keypad by the door is awake.'
      : 'The panel comes off. One fuse socket is empty — the keypad has no power.');
  }
  if (item === 'fuse' && id === 'fusebox') {
    if (state.fuseIn) return say(state, 'The fuse is already seated.');
    state.fuseIn = true;
    state.inventory = state.inventory.filter((i) => i !== 'fuse');
    state.selected = null;
    progress(state, now);
    return say(state, 'The fuse clicks home. Across the room, the door keypad lights up.', 'unlock');
  }
  if (item === 'ironKey' && id === 'door') {
    if (state.ironUnlocked && state.keypadDone) return null; // fall through: push the door open
    if (state.ironUnlocked) return say(state, 'The iron lock is already turned.');
    state.ironUnlocked = true;
    state.selected = null;
    progress(state, now);
    return say(state, state.keypadDone
      ? 'The iron lock turns. Push the door — you are out.'
      : 'The iron lock turns with a deep clunk. The keypad lock still holds.', 'unlock');
  }
  if (item === 'note') {
    state.overlay = 'note';
    return say(state, ITEMS.note.blurb);
  }
  return say(state, `The ${ITEMS[item].name.toLowerCase()} does nothing here.`, 'deny');
}

// One click on a room hotspot. Returns a sound cue name for the audio layer.
export function interact(state, id, now = 0) {
  if (state.escaped) return 'click';
  state.moves += 1;
  if (id === 'lamp') {
    state.lampOn = !state.lampOn;
    return say(state, state.lampOn
      ? 'Click. The lamp flares back to life — the clock reads 7:42 again.'
      : 'Click. The lamp dies. Only moonlight, rain, and whatever stands outside.', 'switch');
  }
  const used = useSelectedOn(state, id, now);
  if (used) return used;
  switch (id) {
    case 'rug':
      if (!state.rugSearched) {
        state.rugSearched = true;
        take(state, 'brassKey', now);
        return say(state, 'Under the rug: a brass key. Someone hid it badly, or wanted it found.', 'pickup');
      }
      return say(state, 'Nothing else under the rug but dust in the shape of a key.');
    case 'drawer':
    case 'desk':
      if (state.drawerOpen) return say(state, 'The open drawer holds gear blanks, oil, and no more secrets.');
      return say(state, state.inventory.includes('brassKey')
        ? 'Padlocked. Select the brass key in your inventory, then click the drawer.'
        : 'A padlocked drawer. The key is somewhere in this room — think like the person who hid it.');
    case 'painting':
      if (state.paintingMoved) { state.overlay = 'painting'; return say(state, 'Behind the painting: 12 — 4 — 27, scratched deep.'); }
      return say(state, 'A lighthouse, painted well. Its frame is screwed to the wall — four flat-head screws.');
    case 'clock':
      return say(state, 'The clock stopped at 7:42 and never ticked again. Four digits, in plain sight all along.');
    case 'safe':
      if (state.safeOpen) return say(state, 'The safe stands open and empty. It gave up its fuse and its key.');
      state.overlay = 'dial';
      return say(state, 'A three-dial safe. Turn each dial with + and −, or the arrow keys, then pull OPEN.');
    case 'fusebox':
      return say(state, state.fuseIn
        ? 'The fuse box hums softly. Power reaches the door keypad.'
        : 'A fuse box, panel screwed shut. Through the slot you can see one empty socket.');
    case 'keypad':
      if (state.keypadDone) return say(state, 'The keypad glows green. That lock is done.');
      if (!state.fuseIn) return say(state, 'The keypad is dark. No power — something must feed it first.', 'deny');
      state.overlay = 'keypad';
      state.keypadEntry = '';
      return say(state, 'Four digits. The room has been showing you a number since you woke up.');
    case 'door': {
      const locks = [state.drawerOpen, state.safeOpen, state.keypadDone && state.ironUnlocked];
      if (state.keypadDone && state.ironUnlocked) {
        state.escaped = true;
        state.finishedAt = now;
        state.overlay = 'win';
        return say(state, 'Cold rain, open air. Room 9 keeps its clock; you keep the morning.', 'win');
      }
      const left = [];
      if (!state.ironUnlocked) left.push('the iron key lock');
      if (!state.keypadDone) left.push(state.fuseIn ? 'the keypad code' : 'the dead keypad');
      return say(state, `Still held by ${left.join(' and ')}. (${locks.filter(Boolean).length} of 3 locks beaten)`, 'deny');
    }
    case 'books':
      return say(state, 'Horology, tides, one novel with the last page torn out. A margin note: "E. hides keys low."');
    case 'window':
      return say(state, 'Rain, a streetlamp, nobody coming. The window is painted shut — the door is the way.');
    case 'plant':
      return say(state, 'A plant surviving on spite. The soil is dry; nothing is buried in it.');
    default:
      return say(state, 'Nothing there.');
  }
}

export function turnDial(state, index, delta) {
  state.dial[index] = (state.dial[index] + delta + 40) % 40;
  return 'dial';
}

export function tryDial(state, now = 0) {
  if (state.dial.every((v, i) => v === DIAL_CODE[i])) {
    state.safeOpen = true;
    state.overlay = null;
    take(state, 'fuse', now);
    take(state, 'ironKey', now);
    return say(state, 'Lock 2 open. Inside the safe: a glass fuse and a heavy iron door key.', 'unlock');
  }
  state.shake = 1;
  return say(state, 'The dials spin back. Wrong combination — the painting knows the right one.', 'deny');
}

export function pressKeypad(state, key, now = 0) {
  if (key === 'C') { state.keypadEntry = ''; return 'click'; }
  if (key === 'E') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadDone = true;
      state.overlay = null;
      progress(state, now);
      return say(state, state.ironUnlocked
        ? 'Green. Both door locks are beaten — click the door and walk out.'
        : 'Green. The keypad lock releases. Only the iron key lock remains.', 'unlock');
    }
    state.keypadEntry = '';
    state.shake = 1;
    return say(state, 'Red. Four digits, and the clock has been showing them all along.', 'deny');
  }
  if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) state.keypadEntry += key;
  return 'key';
}

// A hint only once the room has stalled: 45 seconds without progress.
export function hint(state, now = 0) {
  if (now - state.lastProgressAt < 45000) {
    return say(state, 'No hint yet — the room has not stalled. Look low, look at the walls, read what you carry.');
  }
  state.lastProgressAt = now;
  if (!state.rugSearched) return say(state, 'Hint: E. hides keys low. Check under the rug.');
  if (!state.drawerOpen) return say(state, 'Hint: select the brass key, then click the desk drawer.');
  if (!state.paintingMoved) return say(state, 'Hint: the note points at the painting. Select the screwdriver and click it.');
  if (!state.safeOpen) return say(state, 'Hint: the safe dials want 12, 4, 27 — left to right.');
  if (!state.fuseIn) return say(state, 'Hint: select the fuse and click the fuse box beside the bookshelf.');
  if (!state.keypadDone) return say(state, 'Hint: the keypad code is the stopped clock, written as four digits.');
  if (!state.ironUnlocked) return say(state, 'Hint: select the iron key and click the door.');
  return say(state, 'Hint: click the door. You have beaten all three locks.');
}

export function locksBeaten(state) {
  return [state.drawerOpen, state.safeOpen, state.keypadDone && state.ironUnlocked]
    .filter(Boolean).length;
}
