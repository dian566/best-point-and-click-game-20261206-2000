// The screenshot scenes behind ?shot=cover|start|puzzle|win. Each one sets the real
// world state directly — the same state a player reaches by playing — then the boot
// paints it, so every screenshot is a true render of the game's own code.
import { LINES, SCREEN_PLAY, SCREEN_WIN } from './config.js';

/**
 * Stage the named scene on `world` and return the dialogue the frame should show.
 * cover: mid-puzzle, key and gear in the pocket, three clicks left, the clock glowing.
 * start: the first frame of play, seven clicks, the key still on its hook.
 * puzzle: the clock just fixed, the bolts sliding back, the door ready.
 * win: escaped in six clicks, one to spare.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.start();
  if (name === 'start') {
    state.hovered = 'key';
    state.focused = 'key';
    state.dialogue = { speaker: 'Marmalade', text: LINES.intro };
    return;
  }
  if (name === 'puzzle') {
    state.hasKey = true;
    state.inventory = ['key', 'gear'];
    state.selected = 'gear';
    state.chestOpen = true;
    state.clockFixed = true;
    state.doorOpen = true;
    state.clicksLeft = 2;
    state.clicksUsed = 5;
    state.hovered = 'door';
    state.focused = 'door';
    state.dialogue = { speaker: 'Marmalade', text: LINES.clockFixed };
    return;
  }
  if (name === 'win') {
    state.hasKey = true;
    state.inventory = ['key', 'gear'];
    state.chestOpen = true;
    state.clockFixed = true;
    state.doorOpen = true;
    state.clicksLeft = 3;
    state.clicksUsed = 4;
    state.screen = SCREEN_WIN;
    state.best = 4;
    state.dialogue = { speaker: 'Marmalade', text: 'You step into the night. 4 clicks spent, 3 to spare.' };
    return;
  }
  // cover (and any other name): the richest frame — gear in hand, clock waiting.
  state.hasKey = true;
  state.inventory = ['key', 'gear'];
  state.selected = 'gear';
  state.chestOpen = true;
  state.clicksLeft = 3;
  state.clicksUsed = 4;
  state.hovered = 'clock';
  state.focused = 'clock';
  state.dialogue = { speaker: 'Marmalade', text: LINES.catGear };
}
