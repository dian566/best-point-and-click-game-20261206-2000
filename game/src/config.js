// SEVEN — Escape the Clockmaker's Attic in 7 clicks.
// Shared constants: the logical stage, the click budget, and every hotspot's place in the room.
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;
export const CLICK_BUDGET = 7;
export const BEST_KEY = 'seven-best-clicks';

// Screens the game moves between.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

// Inventory item ids.
export const ITEM_KEY = 'key';
export const ITEM_GEAR = 'gear';

// Hotspot ids, in Tab order.
export const HOT_KEY = 'key';
export const HOT_CHEST = 'chest';
export const HOT_CLOCK = 'clock';
export const HOT_WINDOW = 'window';
export const HOT_CAT = 'cat';
export const HOT_DOOR = 'door';

/** Where each hotspot lives on the 1280x800 stage, and the label the cursor shows. */
export const HOTSPOTS = [
  { id: HOT_KEY, label: 'Brass Key', kind: 'circle', x: 790, y: 398, r: 46 },
  { id: HOT_CHEST, label: 'Oak Chest', kind: 'rect', x: 296, y: 516, w: 178, h: 128 },
  { id: HOT_CLOCK, label: 'Brass Clock', kind: 'circle', x: 610, y: 196, r: 108 },
  { id: HOT_WINDOW, label: 'Round Window', kind: 'rect', x: 878, y: 58, w: 304, h: 244 },
  { id: HOT_CAT, label: 'Marmalade the Cat', kind: 'ellipse', x: 952, y: 428, rx: 96, ry: 74 },
  { id: HOT_DOOR, label: 'Oak Door', kind: 'rect', x: 88, y: 218, w: 174, h: 424 },
];

/** What Marmalade says. The cat remembers what you have done: each line is keyed to progress. */
export const LINES = {
  intro: 'Seven clicks, human. Spend them like they are your last — they are.',
  takeKey: 'A brass key, warm as if just held. The chest will know it.',
  keyAgain: 'Already in your pocket, human. The hook is bare.',
  chestLocked: 'Locked tight. The key hangs on its hook by the window.',
  chestOpen: 'Inside: a brass gear, and a note — “The clock eats brass. Feed it.”',
  chestEmpty: 'Empty now, save for a smell of cedar.',
  clockBroken: 'Stopped at 6:59. A tooth is missing from its works — a brass one.',
  clockFixed: 'The clock strikes SEVEN — the bolts slide back like a sigh.',
  clockDone: 'It ticks again. The room has never sounded so alive.',
  window: 'Moonlight, three floors down. The way out is in this room.',
  doorLocked: 'Locked. Three bolts, one clock, one key.',
  catStart: 'Seven clicks, human. The key, the chest, the clock — in that order, if you are wise.',
  catKey: 'The chest dreams of that key. It has waited a hundred years.',
  catGear: 'A brass gear! The clock is missing a tooth — a brass one.',
  catClock: 'SEVEN! The bolts are listening. Go — the door!',
  lose: 'Out of clicks. The attic keeps you — until someone else spends seven.',
};
