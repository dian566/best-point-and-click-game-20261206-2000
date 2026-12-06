// Input: mouse hover and clicks over the canvas, plus the keyboard.
// Tab cycles the hotspots, Enter uses the focused one, 1–6 jump straight to one,
// R restarts, Escape goes back to the title. Clicks are reported in stage coordinates.
import { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { unlockAudio } from './audio.js';

export const ACTION_CONFIRM = 1;

/** Point-in-hotspot test, in stage coordinates. */
export function hotspotAt(spot, x, y) {
  if (spot.kind === 'circle') {
    const dx = x - spot.x;
    const dy = y - spot.y;
    return dx * dx + dy * dy <= spot.r * spot.r;
  }
  if (spot.kind === 'ellipse') {
    const dx = (x - spot.x) / spot.rx;
    const dy = (y - spot.y) / spot.ry;
    return dx * dx + dy * dy <= 1;
  }
  return x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h;
}

/** Inventory slots, laid out to match the renderer: two 92x92 boxes. */
export function inventorySlotAt(x, y) {
  const slots = [
    { item: 'key', x: 1010, y: 668, w: 92, h: 92 },
    { item: 'gear', x: 1118, y: 668, w: 92, h: 92 },
  ];
  for (const slot of slots) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot.item;
  }
  return null;
}

export function createInput(canvas, world) {
  let mouseX = -1;
  let mouseY = -1;
  let clicked = null;
  let keyAction = 0;
  let keyHotspot = null;
  let restartWanted = false;
  let titleWanted = false;

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toStage(event);
    mouseX = point.x;
    mouseY = point.y;
  });

  canvas.addEventListener('mouseleave', () => {
    mouseX = -1;
    mouseY = -1;
  });

  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const point = toStage(event);
    clicked = point;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    unlockAudio();
    const state = world.state;
    if (event.key === 'Tab') {
      event.preventDefault();
      const spots = world.activeHotspots();
      if (spots.length === 0) return;
      const current = spots.findIndex((spot) => spot.id === state.focused);
      const next = event.shiftKey
        ? (current <= 0 ? spots.length - 1 : current - 1)
        : (current + 1) % spots.length;
      state.focused = spots[next].id;
      state.hovered = state.focused;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (state.screen === SCREEN_TITLE || state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
        keyAction = ACTION_CONFIRM;
      } else if (state.focused) {
        keyHotspot = state.focused;
      }
      return;
    }
    if (event.key >= '1' && event.key <= '6') {
      const spots = world.activeHotspots();
      const spot = spots[Number.parseInt(event.key, 10) - 1];
      if (spot && state.screen === SCREEN_PLAY) keyHotspot = spot.id;
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (state.screen === SCREEN_PLAY || state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) restartWanted = true;
      return;
    }
    if (event.key === 'Escape') {
      if (state.screen === SCREEN_PLAY) titleWanted = true;
    }
  });

  /** The mouse position in stage coordinates, or null when it has left the canvas. */
  function mouse() {
    return mouseX < 0 ? null : { x: mouseX, y: mouseY };
  }

  /** Take and clear the click queued since the last frame (at most one a frame). */
  function takeClick() {
    const point = clicked;
    clicked = null;
    return point;
  }

  function takeKeys() {
    const out = { action: keyAction, hotspot: keyHotspot, restart: restartWanted, title: titleWanted };
    keyAction = 0;
    keyHotspot = null;
    restartWanted = false;
    titleWanted = false;
    return out;
  }

  return { mouse, takeClick, takeKeys };
}
