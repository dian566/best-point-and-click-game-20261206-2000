// The world: the attic's state, the click budget, and what each click does.
// One rule bends the genre: every click is spent forever. There are exactly seven,
// and the escape needs six — one spare for a mistake, or for asking the cat.
import {
  BEST_KEY, CLICK_BUDGET, HOT_CAT, HOT_CHEST, HOT_CLOCK, HOT_DOOR, HOT_KEY, HOT_WINDOW,
  HOTSPOTS, ITEM_GEAR, ITEM_KEY, LINES, SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE,
  SCREEN_WIN,
} from './config.js';
import { playChime, playClick, playLose, playPickup, playUnlock, playWin } from './audio.js';

export const EVENT_WIN = 1;
export const EVENT_LOSE = 2;

/** A fresh attic: seven clicks, empty pockets, a cat who is counting. */
export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    clicksLeft: CLICK_BUDGET,
    clicksUsed: 0,
    inventory: [],
    selected: null,
    chestOpen: false,
    clockFixed: false,
    doorOpen: false,
    hasKey: false,
    dialogue: { speaker: 'Marmalade', text: LINES.intro },
    hovered: null,
    focused: null,
    random,
    best: null,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.clicksLeft = CLICK_BUDGET;
    state.clicksUsed = 0;
    state.inventory = [];
    state.selected = null;
    state.chestOpen = false;
    state.clockFixed = false;
    state.doorOpen = false;
    state.hasKey = false;
    state.dialogue = { speaker: 'Marmalade', text: LINES.intro };
    state.hovered = null;
    state.focused = null;
  }

  function start() {
    reset();
    state.screen = SCREEN_PLAY;
    state.dialogue = { speaker: 'Marmalade', text: LINES.intro };
  }

  /** Hotspots that can still be clicked right now (the key leaves once it is taken). */
  function activeHotspots() {
    return HOTSPOTS.filter((spot) => !(spot.id === HOT_KEY && state.hasKey));
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
  }

  /** Resolve one spent click on a hotspot. Returns EVENT_WIN / EVENT_LOSE, else 0. */
  function clickHotspot(id) {
    if (state.screen !== SCREEN_PLAY) return 0;
    if (state.clicksLeft <= 0) return 0;
    state.clicksLeft -= 1;
    state.clicksUsed += 1;
    const usedItem = state.selected;
    state.selected = null;

    if (id === HOT_KEY) {
      state.hasKey = true;
      state.inventory.push(ITEM_KEY);
      say('Marmalade', LINES.takeKey);
      playPickup();
    } else if (id === HOT_CHEST) {
      if (state.chestOpen) {
        say('You', LINES.chestEmpty);
        playClick();
      } else if (usedItem === ITEM_KEY) {
        state.chestOpen = true;
        state.inventory.push(ITEM_GEAR);
        say('You', LINES.chestOpen);
        playUnlock();
      } else {
        say('Marmalade', LINES.chestLocked);
        playClick();
      }
    } else if (id === HOT_CLOCK) {
      if (state.clockFixed) {
        say('Marmalade', LINES.clockDone);
        playClick();
      } else if (usedItem === ITEM_GEAR) {
        state.clockFixed = true;
        state.doorOpen = true;
        say('Marmalade', LINES.clockFixed);
        playChime();
      } else {
        say('Marmalade', LINES.clockBroken);
        playClick();
      }
    } else if (id === HOT_WINDOW) {
      say('You', LINES.window);
      playClick();
    } else if (id === HOT_CAT) {
      if (state.clockFixed) say('Marmalade', LINES.catClock);
      else if (state.chestOpen) say('Marmalade', LINES.catGear);
      else if (state.hasKey) say('Marmalade', LINES.catKey);
      else say('Marmalade', LINES.catStart);
      playClick();
    } else if (id === HOT_DOOR) {
      if (state.doorOpen) {
        state.screen = SCREEN_WIN;
        say('Marmalade', `You step into the night. ${state.clicksUsed} clicks spent, ${CLICK_BUDGET - state.clicksUsed} to spare.`);
        playWin();
        return EVENT_WIN;
      }
      say('Marmalade', LINES.doorLocked);
      playClick();
    }

    if (state.clicksLeft <= 0 && state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_LOSE;
      say('Marmalade', LINES.lose);
      playLose();
      return EVENT_LOSE;
    }
    return 0;
  }

  /** Click an inventory slot: select the object, or put it back down. */
  function clickInventory(item) {
    if (state.screen !== SCREEN_PLAY) return;
    state.selected = state.selected === item ? null : item;
    playClick();
  }

  function readBest() {
    try {
      const value = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '', 10);
      state.best = Number.isInteger(value) && value > 0 ? value : null;
    } catch {
      state.best = null;
    }
  }

  function saveBest() {
    if (state.best !== null && state.clicksUsed < state.best) {
      try {
        window.localStorage.setItem(BEST_KEY, String(state.clicksUsed));
      } catch {
        // Storage can be off: the best then lasts this visit only.
      }
      state.best = state.clicksUsed;
    } else if (state.best === null) {
      try {
        window.localStorage.setItem(BEST_KEY, String(state.clicksUsed));
      } catch {
        // Storage can be off.
      }
      state.best = state.clicksUsed;
    }
  }

  return { state, reset, start, activeHotspots, clickHotspot, clickInventory, readBest, saveBest };
}
