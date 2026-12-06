// The renderer: one canvas, painted by hand — no images, no fonts fetched, nothing
// over the network. The attic is drawn from layered shapes: lamplight, moonlight,
// wood grain, a brass clock, a tabby cat, and the seven-click counter up top.
import {
  CLICK_BUDGET, HOTSPOTS, ITEM_GEAR, ITEM_KEY, SCREEN_LOSE, SCREEN_PLAY,
  SCREEN_TITLE, SCREEN_WIN, STAGE_HEIGHT, STAGE_WIDTH,
} from './config.js';
import { hotspotAt } from './input.js';
import { createRandom } from './random.js';

const WALL_TOP = '#3a2f2a';
const WALL_BOTTOM = '#241c18';
const WOOD_DARK = '#4a3220';
const WOOD = '#6b4423';
const WOOD_LIGHT = '#8a5a2e';
const BRASS = '#d9a441';
const BRASS_DARK = '#9a6f1f';
const MOON = '#f4ead0';
const PARCHMENT = '#efe3c2';
const INK = '#2b2018';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dust = createRandom(7);
  const motes = [];
  for (let i = 0; i < 42; i += 1) {
    motes.push({ x: 60 + dust() * 1160, y: 80 + dust() * 540, r: 0.8 + dust() * 1.8, a: 0.12 + dust() * 0.25 });
  }
  const stars = [];
  for (let i = 0; i < 26; i += 1) {
    stars.push({ x: 890 + dust() * 280, y: 70 + dust() * 220, r: 0.8 + dust() * 1.4 });
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawWall() {
    const wall = ctx.createLinearGradient(0, 56, 0, 648);
    wall.addColorStop(0, WALL_TOP);
    wall.addColorStop(1, WALL_BOTTOM);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 56, STAGE_WIDTH, 592);
    // Wainscot line and floorboards.
    ctx.fillStyle = '#171009';
    ctx.fillRect(0, 560, STAGE_WIDTH, 6);
    ctx.fillStyle = '#2e2015';
    ctx.fillRect(0, 566, STAGE_WIDTH, 82);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let x = 40; x < STAGE_WIDTH; x += 130) {
      ctx.beginPath();
      ctx.moveTo(x, 566);
      ctx.lineTo(x - 24, 648);
      ctx.stroke();
    }
    // Oval rug.
    ctx.fillStyle = '#5d1f24';
    ctx.beginPath();
    ctx.ellipse(640, 668, 300, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(640, 668, 268, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawWindow(state) {
    const glow = ctx.createRadialGradient(1030, 180, 20, 1030, 180, 260);
    glow.addColorStop(0, 'rgba(244,234,208,0.28)');
    glow.addColorStop(1, 'rgba(244,234,208,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(820, 40, 420, 320);
    // Round-top frame.
    ctx.fillStyle = '#1c130c';
    ctx.beginPath();
    ctx.moveTo(878, 302);
    ctx.lineTo(878, 150);
    ctx.arc(1030, 150, 152, Math.PI, 0);
    ctx.lineTo(1182, 302);
    ctx.closePath();
    ctx.fill();
    const sky = ctx.createLinearGradient(0, 60, 0, 300);
    sky.addColorStop(0, '#0e1a33');
    sky.addColorStop(1, '#274067');
    ctx.fillStyle = sky;
    ctx.beginPath();
    ctx.moveTo(890, 296);
    ctx.lineTo(890, 152);
    ctx.arc(1030, 152, 140, Math.PI, 0);
    ctx.lineTo(1170, 296);
    ctx.closePath();
    ctx.fill();
    // Moon and stars.
    ctx.fillStyle = MOON;
    ctx.beginPath();
    ctx.arc(1090, 130, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(14,26,51,0.55)';
    ctx.beginPath();
    ctx.arc(1078, 122, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,234,208,0.9)';
    for (const star of stars) {
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Mullions.
    ctx.strokeStyle = '#1c130c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(1030, 60);
    ctx.lineTo(1030, 296);
    ctx.moveTo(890, 180);
    ctx.lineTo(1170, 180);
    ctx.stroke();
    // Moonlight shaft across the floor.
    ctx.fillStyle = 'rgba(190,205,235,0.10)';
    ctx.beginPath();
    ctx.moveTo(920, 302);
    ctx.lineTo(1140, 302);
    ctx.lineTo(1230, 648);
    ctx.lineTo(860, 648);
    ctx.closePath();
    ctx.fill();
    void state;
  }

  function drawDoor(state) {
    ctx.fillStyle = '#120c07';
    ctx.fillRect(80, 210, 190, 440);
    if (state.doorOpen) {
      // Swung open: night beyond, and moonlight spilling onto the boards.
      const night = ctx.createLinearGradient(0, 218, 0, 642);
      night.addColorStop(0, '#0e1a33');
      night.addColorStop(1, '#274067');
      ctx.fillStyle = night;
      ctx.fillRect(96, 226, 158, 408);
      ctx.fillStyle = MOON;
      ctx.beginPath();
      ctx.arc(175, 300, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(244,234,208,0.16)';
      ctx.beginPath();
      ctx.moveTo(96, 634);
      ctx.lineTo(254, 634);
      ctx.lineTo(330, 668);
      ctx.lineTo(40, 668);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = WOOD_DARK;
      ctx.fillRect(238, 226, 16, 408);
      return;
    }
    // Closed oak door: planks, iron bands, three bolts.
    ctx.fillStyle = WOOD;
    ctx.fillRect(96, 226, 158, 408);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    for (let x = 122; x < 254; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 226);
      ctx.lineTo(x, 634);
      ctx.stroke();
    }
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(96, 300, 158, 14);
    ctx.fillRect(96, 470, 158, 14);
    // Three bolts: they slide back once the clock is fixed.
    for (let i = 0; i < 3; i += 1) {
      const y = 258 + i * 34;
      const slid = state.clockFixed ? 26 : 0;
      ctx.fillStyle = '#c9c9c9';
      ctx.fillRect(150 + slid, y, 52, 12);
      ctx.fillStyle = '#5a5a5a';
      ctx.beginPath();
      ctx.arc(150 + slid, y + 6, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ring handle.
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(232, 430, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawClock(state) {
    // Brass case and face.
    const brass = ctx.createRadialGradient(610, 196, 20, 610, 196, 108);
    brass.addColorStop(0, '#f2c14e');
    brass.addColorStop(0.7, BRASS);
    brass.addColorStop(1, BRASS_DARK);
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.arc(610, 196, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5e3d0e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(610, 196, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f7ecd2';
    ctx.beginPath();
    ctx.arc(610, 196, 88, 0, Math.PI * 2);
    ctx.fill();
    // Roman numerals.
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(numerals[i], 610 + Math.cos(angle) * 68, 196 + Math.sin(angle) * 68);
    }
    // Missing tooth: a small gap in the works, drawn as a dark notch under the face.
    if (!state.clockFixed) {
      ctx.fillStyle = '#3a2a12';
      ctx.beginPath();
      ctx.arc(610, 292, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hands: 6:59 while broken, 7:00 once fixed.
    const minuteAngle = state.clockFixed ? -Math.PI / 2 : -Math.PI / 2 + (59 / 60) * Math.PI * 2;
    const hourAngle = state.clockFixed ? (7 / 12) * Math.PI * 2 - Math.PI / 2 : (6.98 / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(610, 196);
    ctx.lineTo(610 + Math.cos(hourAngle) * 44, 196 + Math.sin(hourAngle) * 44);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(610, 196);
    ctx.lineTo(610 + Math.cos(minuteAngle) * 66, 196 + Math.sin(minuteAngle) * 66);
    ctx.stroke();
    ctx.fillStyle = BRASS_DARK;
    ctx.beginPath();
    ctx.arc(610, 196, 7, 0, Math.PI * 2);
    ctx.fill();
    if (state.clockFixed) {
      const glow = ctx.createRadialGradient(610, 196, 10, 610, 196, 150);
      glow.addColorStop(0, 'rgba(242,193,78,0.35)');
      glow.addColorStop(1, 'rgba(242,193,78,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(610, 196, 150, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pendulum case below.
    ctx.fillStyle = WOOD_DARK;
    roundRect(566, 304, 88, 92, 10);
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(610, 316);
    ctx.lineTo(610, 372);
    ctx.stroke();
    ctx.fillStyle = BRASS;
    ctx.beginPath();
    ctx.arc(610, 378, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWorkbench() {
    ctx.fillStyle = WOOD_DARK;
    ctx.fillRect(700, 500, 480, 18);
    ctx.fillStyle = WOOD;
    ctx.fillRect(700, 486, 480, 16);
    ctx.fillStyle = WOOD_DARK;
    ctx.fillRect(716, 518, 18, 120);
    ctx.fillRect(1146, 518, 18, 120);
    // Tools and jars on the bench: a screwdriver, a jar of gears, a candle.
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(740, 486);
    ctx.lineTo(800, 486);
    ctx.stroke();
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(736, 478, 10, 10);
    ctx.fillStyle = 'rgba(180,200,220,0.5)';
    roundRect(1060, 448, 46, 38, 6);
    ctx.fill();
    ctx.fillStyle = BRASS;
    ctx.beginPath();
    ctx.arc(1075, 470, 8, 0, Math.PI * 2);
    ctx.arc(1090, 478, 6, 0, Math.PI * 2);
    ctx.fill();
    // Candle with a warm flame.
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(1130, 452, 12, 34);
    const flame = ctx.createRadialGradient(1136, 442, 2, 1136, 442, 22);
    flame.addColorStop(0, 'rgba(255,214,120,0.9)');
    flame.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.arc(1136, 442, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.ellipse(1136, 444, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCat() {
    // Marmalade, the clockmaker's tabby: orange, curled tail, green eyes, readable silhouette.
    ctx.fillStyle = '#c97b2d';
    // Tail curled around the body.
    ctx.strokeStyle = '#c97b2d';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1000, 470);
    ctx.quadraticCurveTo(1060, 486, 1052, 440);
    ctx.stroke();
    ctx.strokeStyle = '#8a4d14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1040, 482);
    ctx.quadraticCurveTo(1058, 478, 1052, 452);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#c97b2d';
    ctx.beginPath();
    ctx.ellipse(952, 452, 52, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stripes on the back.
    ctx.strokeStyle = '#8a4d14';
    ctx.lineWidth = 5;
    for (const dx of [-28, -8, 12, 30]) {
      ctx.beginPath();
      ctx.moveTo(952 + dx - 8, 418);
      ctx.quadraticCurveTo(952 + dx, 428, 952 + dx - 6, 448);
      ctx.stroke();
    }
    // Head.
    ctx.fillStyle = '#d98a35';
    ctx.beginPath();
    ctx.arc(934, 400, 30, 0, Math.PI * 2);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(912, 382);
    ctx.lineTo(906, 356);
    ctx.lineTo(928, 372);
    ctx.closePath();
    ctx.moveTo(956, 382);
    ctx.lineTo(962, 356);
    ctx.lineTo(942, 372);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8a860';
    ctx.beginPath();
    ctx.moveTo(914, 378);
    ctx.lineTo(910, 362);
    ctx.lineTo(924, 372);
    ctx.closePath();
    ctx.moveTo(954, 378);
    ctx.lineTo(958, 362);
    ctx.lineTo(944, 372);
    ctx.closePath();
    ctx.fill();
    // Eyes: green, watching you. Muzzle and whiskers.
    ctx.fillStyle = '#7fae3f';
    ctx.beginPath();
    ctx.arc(924, 398, 5, 0, Math.PI * 2);
    ctx.arc(946, 398, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c130c';
    ctx.beginPath();
    ctx.arc(924, 398, 2.4, 0, Math.PI * 2);
    ctx.arc(946, 398, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a860';
    ctx.beginPath();
    ctx.ellipse(935, 414, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,168,96,0.9)';
    ctx.lineWidth = 1.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(935 + side * 10, 412);
      ctx.lineTo(935 + side * 34, 406);
      ctx.moveTo(935 + side * 10, 416);
      ctx.lineTo(935 + side * 34, 418);
      ctx.stroke();
    }
    // Paws.
    ctx.fillStyle = '#c97b2d';
    ctx.beginPath();
    ctx.ellipse(924, 488, 14, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(958, 488, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChest(state) {
    // Oak chest with brass bands; the lid swings open once unlocked.
    ctx.fillStyle = '#120c07';
    ctx.fillRect(290, 510, 190, 140);
    ctx.fillStyle = WOOD;
    roundRect(296, 528, 178, 116, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let x = 330; x < 474; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, 528);
      ctx.lineTo(x, 644);
      ctx.stroke();
    }
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(296, 560, 178, 10);
    if (state.chestOpen) {
      // Open lid, leaning back, and the warm glow of what was inside.
      ctx.fillStyle = WOOD_LIGHT;
      ctx.beginPath();
      ctx.moveTo(296, 528);
      ctx.lineTo(330, 470);
      ctx.lineTo(440, 470);
      ctx.lineTo(474, 528);
      ctx.closePath();
      ctx.fill();
      const glow = ctx.createRadialGradient(385, 540, 4, 385, 540, 70);
      glow.addColorStop(0, 'rgba(242,193,78,0.5)');
      glow.addColorStop(1, 'rgba(242,193,78,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(320, 500, 130, 90);
      ctx.fillStyle = '#241505';
      ctx.fillRect(320, 528, 130, 22);
    } else {
      // Closed lid and a brass lock.
      ctx.fillStyle = WOOD_LIGHT;
      ctx.beginPath();
      ctx.moveTo(296, 528);
      ctx.quadraticCurveTo(385, 492, 474, 528);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = BRASS;
      roundRect(370, 548, 30, 36, 4);
      ctx.fill();
      ctx.fillStyle = '#241505';
      ctx.beginPath();
      ctx.arc(385, 566, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(382, 566, 6, 12);
    }
  }

  function drawKeyHook(state) {
    // A wall hook by the window; the brass key hangs here until taken.
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(786, 356, 8, 12);
    ctx.beginPath();
    ctx.arc(790, 372, 8, 0, Math.PI * 2);
    ctx.fill();
    if (state.hasKey) return;
    const shimmer = ctx.createRadialGradient(790, 398, 4, 790, 398, 40);
    shimmer.addColorStop(0, 'rgba(242,193,78,0.5)');
    shimmer.addColorStop(1, 'rgba(242,193,78,0)');
    ctx.fillStyle = shimmer;
    ctx.beginPath();
    ctx.arc(790, 398, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(790, 388, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(790, 398);
    ctx.lineTo(790, 430);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(790, 418);
    ctx.lineTo(804, 418);
    ctx.moveTo(790, 428);
    ctx.lineTo(804, 428);
    ctx.stroke();
  }

  function drawLamp() {
    // A hanging lamp over the chest side of the room, the warm heart of the painting.
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(400, 56);
    ctx.lineTo(400, 96);
    ctx.stroke();
    const glow = ctx.createRadialGradient(400, 130, 10, 400, 130, 260);
    glow.addColorStop(0, 'rgba(255,205,110,0.34)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(400, 130, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241505';
    ctx.beginPath();
    ctx.moveTo(366, 96);
    ctx.lineTo(434, 96);
    ctx.lineTo(416, 128);
    ctx.lineTo(384, 128);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd678';
    ctx.beginPath();
    ctx.arc(400, 128, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDust() {
    ctx.fillStyle = '#ffffff';
    for (const mote of motes) {
      ctx.globalAlpha = mote.a;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawVignette() {
    const shade = ctx.createRadialGradient(640, 360, 260, 640, 360, 780);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 56, STAGE_WIDTH, 592);
  }

  /** A golden pulse around the hotspot under the cursor, with its name on a tag. */
  function drawHotspotGlow(state, mouse) {
    if (state.screen !== SCREEN_PLAY) return;
    const spot = state.hovered
      ? HOTSPOTS.find((item) => item.id === state.hovered)
      : null;
    if (!spot) return;
    const pulse = 0.55 + 0.3 * Math.sin(Date.now() / 280);
    ctx.strokeStyle = `rgba(242,193,78,${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    if (spot.kind === 'circle') {
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r + 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (spot.kind === 'ellipse') {
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, spot.rx + 6, spot.ry + 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 10);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    if (state.focused === spot.id) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      if (spot.kind === 'circle') {
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, spot.r + 12, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        roundRect(spot.x - 12, spot.y - 12, spot.w + 24, spot.h + 24, 12);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    // Name tag by the cursor, with the key number for the keyboard.
    if (mouse) {
      const index = HOTSPOTS.findIndex((item) => item.id === spot.id);
      const label = `${spot.label}  [${index + 1}]`;
      ctx.font = 'bold 17px Georgia, serif';
      const width = ctx.measureText(label).width + 22;
      const tagX = Math.min(Math.max(mouse.x + 16, 8), STAGE_WIDTH - width - 8);
      const tagY = Math.max(mouse.y - 44, 62);
      ctx.fillStyle = 'rgba(20,14,8,0.92)';
      roundRect(tagX, tagY, width, 30, 6);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tagX + 11, tagY + 16);
    }
  }

  function drawHud(state) {
    ctx.fillStyle = '#160f08';
    ctx.fillRect(0, 0, STAGE_WIDTH, 56);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEVEN', 24, 30);
    ctx.fillStyle = '#cbb98f';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Escape the Clockmaker’s Attic — every click is spent forever.', 150, 30);
    // The click counter: seven pips, spent ones hollow.
    ctx.fillStyle = state.clicksLeft <= 2 ? '#e05a4e' : '#f2c14e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`CLICKS LEFT: ${state.clicksLeft}`, 1150, 30);
    for (let i = 0; i < CLICK_BUDGET; i += 1) {
      const x = 1168 + i * 16;
      ctx.beginPath();
      ctx.arc(x, 30, 5, 0, Math.PI * 2);
      if (i < state.clicksLeft) {
        ctx.fillStyle = state.clicksLeft <= 2 ? '#e05a4e' : '#f2c14e';
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(242,193,78,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.textAlign = 'left';
  }

  function drawDialogue(state) {
    ctx.fillStyle = 'rgba(16,11,7,0.94)';
    roundRect(40, 660, 780, 120, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6a35';
    ctx.lineWidth = 2;
    roundRect(40, 660, 780, 120, 10);
    ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.dialogue.speaker.toUpperCase(), 62, 690);
    ctx.fillStyle = PARCHMENT;
    ctx.font = '20px Georgia, serif';
    wrapText(state.dialogue.text, 62, 720, 736, 26);
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let lineY = y;
    for (const word of words) {
      const test = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(test).width > maxWidth && line !== '') {
        ctx.fillText(line, x, lineY);
        line = word;
        lineY += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, lineY);
  }

  function drawInventoryIcon(item, x, y) {
    if (item === ITEM_KEY) {
      ctx.strokeStyle = BRASS;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x + 26, y + 28, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 26, y + 39);
      ctx.lineTo(x + 26, y + 70);
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + 26, y + 58);
      ctx.lineTo(x + 40, y + 58);
      ctx.moveTo(x + 26, y + 68);
      ctx.lineTo(x + 40, y + 68);
      ctx.stroke();
    } else if (item === ITEM_GEAR) {
      ctx.fillStyle = BRASS;
      ctx.beginPath();
      for (let tooth = 0; tooth < 8; tooth += 1) {
        const angle = (tooth / 8) * Math.PI * 2;
        const tx = x + 46 + Math.cos(angle) * 30;
        const ty = y + 46 + Math.sin(angle) * 30;
        ctx.rect(tx - 6, ty - 6, 12, 12);
      }
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 46, y + 46, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241505';
      ctx.beginPath();
      ctx.arc(x + 46, y + 46, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawInventory(state) {
    ctx.fillStyle = 'rgba(16,11,7,0.94)';
    roundRect(840, 660, 400, 120, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6a35';
    ctx.lineWidth = 2;
    roundRect(840, 660, 400, 120, 10);
    ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('POCKET', 862, 690);
    ctx.fillStyle = '#cbb98f';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(state.selected ? 'Click a hotspot to use it.' : 'Click an object to hold it.', 862, 766);
    const slots = [
      { item: ITEM_KEY, x: 1010, y: 668 },
      { item: ITEM_GEAR, x: 1118, y: 668 },
    ];
    for (const slot of slots) {
      const held = state.inventory.includes(slot.item);
      const selected = state.selected === slot.item;
      ctx.fillStyle = selected ? 'rgba(242,193,78,0.30)' : 'rgba(242,193,78,0.08)';
      roundRect(slot.x, slot.y, 92, 92, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#f2c14e' : 'rgba(138,106,53,0.9)';
      ctx.lineWidth = selected ? 3 : 2;
      roundRect(slot.x, slot.y, 92, 92, 8);
      ctx.stroke();
      if (held) {
        drawInventoryIcon(slot.item, slot.x, slot.y);
      } else {
        ctx.fillStyle = 'rgba(203,185,143,0.4)';
        ctx.font = '13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(slot.item === ITEM_KEY ? 'key' : 'gear', slot.x + 46, slot.y + 50);
        ctx.textAlign = 'left';
      }
    }
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(10,7,4,0.78)';
    ctx.fillRect(0, 56, STAGE_WIDTH, 592);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 120px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEVEN', 640, 250);
    ctx.fillStyle = PARCHMENT;
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillText('Escape the Clockmaker’s Attic in 7 clicks.', 640, 340);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#cbb98f';
    ctx.fillText('Every click is spent forever. The cat is counting.', 640, 392);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 24px Georgia, serif';
    const blink = 0.65 + 0.35 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click to begin —', 640, 470);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#cbb98f';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Mouse: hover a hotspot, click to use it · Tab cycles, Enter uses, 1–6 jump, R restarts', 640, 530);
    if (state.best !== null) {
      ctx.fillStyle = '#f2c14e';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(`Best escape: ${state.best} clicks`, 640, 566);
    }
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(10,7,4,0.55)';
    ctx.fillRect(0, 56, STAGE_WIDTH, 592);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ESCAPED!', 640, 260);
    ctx.fillStyle = PARCHMENT;
    ctx.font = 'italic 28px Georgia, serif';
    ctx.fillText(`Out the door in ${state.clicksUsed} clicks — ${CLICK_BUDGET - state.clicksUsed} to spare.`, 640, 340);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#cbb98f';
    ctx.fillText('The night is cold, the moon is up, and the attic keeps its silence.', 640, 392);
    if (state.best !== null) {
      ctx.fillStyle = '#f2c14e';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(`Best escape: ${state.best} clicks`, 640, 436);
    }
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('Click or press Enter to play again', 640, 500);
    ctx.textAlign = 'left';
  }

  function drawLose(state) {
    void state;
    ctx.fillStyle = 'rgba(10,7,4,0.82)';
    ctx.fillRect(0, 56, STAGE_WIDTH, 592);
    ctx.fillStyle = '#e05a4e';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OUT OF CLICKS', 640, 260);
    ctx.fillStyle = PARCHMENT;
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('The attic keeps you — until someone else spends seven.', 640, 340);
    ctx.fillStyle = '#cbb98f';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('The cat knew. The cat always knows. Ask it sooner next time.', 640, 392);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('Press R or click to try again', 640, 470);
    ctx.textAlign = 'left';
  }

  /** Paint one frame of the game for `state`, with the mouse where it is. */
  function draw(state, mouse) {
    ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    ctx.fillStyle = '#160f08';
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    drawWall();
    drawWindow(state);
    drawDoor(state);
    drawClock(state);
    drawWorkbench();
    drawChest(state);
    drawKeyHook(state);
    drawCat();
    drawLamp();
    drawDust();
    drawVignette();
    drawHotspotGlow(state, mouse);
    drawHud(state);
    drawDialogue(state);
    drawInventory(state);
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    else if (state.screen === SCREEN_WIN) drawWin(state);
    else if (state.screen === SCREEN_LOSE) drawLose(state);
    void SCREEN_PLAY;
  }

  return { draw };
}
