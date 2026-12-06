// Boot and the one loop: hover is read every frame, clicks spend themselves through
// the world, and the renderer paints what is there. The game moves between four
// screens: title, play, win and lose.
//
// ?seed=N fixes the dust and stars. ?shot=cover|start|puzzle|win (with &seed=N)
// stages that scene instead of running the loop, paints it, and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_LOSE, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, createInput, hotspotAt, inventorySlotAt } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
// The bitmap is the stage itself (1280x800); CSS stretches it to the window.
canvas.width = STAGE_WIDTH;
canvas.height = STAGE_HEIGHT;
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
world.readBest();

function announce(message) {
  status.textContent = message;
}

/** Paint the staged scene once, synchronously, so a screenshot never catches a blank frame. */
function runShot(name) {
  stageShot(name, world);
  // Put the cursor where the name tag clears the hotspot it names.
  const mouseByShot = {
    cover: { x: 730, y: 120 },
    start: { x: 830, y: 430 },
    puzzle: { x: 300, y: 460 },
    win: { x: 640, y: 400 },
  };
  const mouse = mouseByShot[name] ?? { x: 640, y: 400 };
  renderer.draw(world.state, mouse);
  renderer.draw(world.state, mouse);
  window.__shotReady = true;
}

function runGame() {
  const input = createInput(canvas, world);

  /** Which hotspot (if any) sits under the mouse right now. */
  function hoveredSpot() {
    const mouse = input.mouse();
    if (!mouse) return null;
    for (const spot of world.activeHotspots()) {
      if (hotspotAt(spot, mouse.x, mouse.y)) return spot;
    }
    return null;
  }

  function handleClick() {
    const point = input.takeClick();
    if (!point) return;
    const state = world.state;
    if (state.screen === SCREEN_TITLE) {
      world.start();
      announce('Playing. Seven clicks. Spend them well.');
      return;
    }
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      world.start();
      announce('Playing. Seven clicks. Spend them well.');
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    // An inventory slot first: selecting an object costs no click.
    const item = inventorySlotAt(point.x, point.y);
    if (item && state.inventory.includes(item)) {
      world.clickInventory(item);
      announce(`${item === 'key' ? 'Brass key' : 'Brass gear'} ${state.selected === item ? 'in hand.' : 'put away.'}`);
      return;
    }
    for (const spot of world.activeHotspots()) {
      if (hotspotAt(spot, point.x, point.y)) {
        const event = world.clickHotspot(spot.id);
        if (event & EVENT_WIN) {
          world.saveBest();
          announce(`Escaped in ${state.clicksUsed} clicks.`);
        } else if (event & EVENT_LOSE) {
          announce('Out of clicks. The attic keeps you.');
        } else {
          announce(state.dialogue.text);
        }
        return;
      }
    }
  }

  function handleKeys() {
    const keys = input.takeKeys();
    const state = world.state;
    if (keys.title && state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_TITLE;
      announce('SEVEN. Click to begin.');
      return;
    }
    if (keys.restart && state.screen !== SCREEN_TITLE) {
      world.start();
      announce('Playing. Seven clicks. Spend them well.');
      return;
    }
    if (keys.action & ACTION_CONFIRM) {
      if (state.screen === SCREEN_TITLE || state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
        world.start();
        announce('Playing. Seven clicks. Spend them well.');
      }
      return;
    }
    if (keys.hotspot) {
      const event = world.clickHotspot(keys.hotspot);
      if (event & EVENT_WIN) {
        world.saveBest();
        announce(`Escaped in ${state.clicksUsed} clicks.`);
      } else if (event & EVENT_LOSE) {
        announce('Out of clicks. The attic keeps you.');
      } else {
        announce(state.dialogue.text);
      }
    }
  }

  function frame() {
    requestAnimationFrame(frame);
    const state = world.state;
    // Hover follows the mouse; the canvas cursor says what answers back.
    const spot = state.screen === SCREEN_PLAY ? hoveredSpot() : null;
    state.hovered = spot ? spot.id : (state.focused ?? null);
    canvas.style.cursor = spot ? 'pointer' : 'default';
    handleClick();
    handleKeys();
    renderer.draw(state, input.mouse());
    void BEST_KEY;
  }

  announce('SEVEN. Escape the Clockmaker’s Attic in 7 clicks. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
