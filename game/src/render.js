// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. The island
// is painted with canvas paths alone — sky, sea, sand, palm, chest, bottle, fire pit, the castaway
// as a dark silhouette and the parrot in bright colours — so the art voice is the game's own.
// Text that holds a number is rebuilt only when the number changes, so a frame allocates nothing.

import {
  BOTTLE,
  CASTAWAY,
  CHEST,
  DIALOGUE_HINT,
  FIELD,
  FIREPIT,
  FONT,
  GOAL_TEXT,
  HORIZON_Y,
  HOTSPOTS,
  ITEM_FLINT,
  ITEM_LETTER,
  ITEMS,
  PALETTE,
  PALM,
  PARROT,
  SHORE_Y,
  SHIP,
} from './config.js';
import { DIALOGUE_BOX, INVENTORY_STRIP, SLOT_GAP, SLOT_HEIGHT, SLOT_WIDTH, slotRect } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_OVER = 'over';

/** The panel's width; its height grows with its lines: room for the title, the lines and the prompt. */
const PANEL = { width: 640, top: 140, line: 34, bottom: 76 };

function hexToRgb(hex) {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(ca[0] + (cb[0] - ca[0]) * t)},${Math.round(ca[1] + (cb[1] - ca[1]) * t)},${Math.round(ca[2] + (cb[2] - ca[2]) * t)})`;
}

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const timeLabel = cachedLabel('');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function wrapText(value, maxWidth, size) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line === '' ? word : `${line} ${word}`;
      if (context.measureText(test).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function circle(x, y, r) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
  }

  function ellipse(x, y, rx, ry, rotation) {
    context.beginPath();
    context.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    context.fill();
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.roundRect(x, y, w, h, r);
    context.fill();
  }

  function drawSky(state) {
    const t = state.sun;
    const gradient = context.createLinearGradient(0, 0, 0, HORIZON_Y);
    gradient.addColorStop(0, mix(PALETTE.skyMorningTop, PALETTE.skyDuskTop, t));
    gradient.addColorStop(1, mix(PALETTE.skyMorningBottom, PALETTE.skyDuskBottom, t));
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, HORIZON_Y + 2);
    // The sun sinks toward the horizon as the day runs out.
    const sunX = 200 + state.sun * 820;
    const sunY = 88 + state.sun * 236;
    const glow = context.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
    glow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
    glow.addColorStop(1, 'rgba(255, 236, 170, 0)');
    context.fillStyle = glow;
    context.fillRect(sunX - 90, sunY - 90, 180, 180);
    context.fillStyle = '#ffdf6b';
    circle(sunX, sunY, 34);
    // Two lazy clouds drifting with the play time.
    context.fillStyle = 'rgba(255,255,255,0.85)';
    const drift = (state.elapsed * 6) % 1400;
    ellipse(300 + drift - 100, 96, 74, 18, 0);
    ellipse(350 + drift - 100, 108, 52, 14, 0);
    ellipse(880 - drift * 0.5, 150, 66, 16, 0);
  }

  function drawSea(state) {
    context.fillStyle = PALETTE.sea;
    context.fillRect(0, HORIZON_Y, FIELD.width, SHORE_Y - HORIZON_Y);
    context.fillStyle = PALETTE.seaDeep;
    context.fillRect(0, HORIZON_Y + 44, FIELD.width, SHORE_Y - HORIZON_Y - 44);
    // Wave lines that slide with the play time.
    context.strokeStyle = PALETTE.seaFoam;
    context.lineWidth = 3;
    for (let row = 0; row < 3; row += 1) {
      const y = HORIZON_Y + 14 + row * 22;
      context.beginPath();
      for (let x = 0; x <= FIELD.width; x += 16) {
        const wave = Math.sin((x + state.elapsed * 40 + row * 90) / 90) * 4;
        if (x === 0) context.moveTo(x, y + wave);
        else context.lineTo(x, y + wave);
      }
      context.stroke();
    }
    if (state.won) drawShip(state);
  }

  function drawShip(state) {
    const x = state.shipX;
    const y = SHIP.y;
    context.fillStyle = PALETTE.shipHull;
    context.beginPath();
    context.moveTo(x - 46, y);
    context.lineTo(x + 46, y);
    context.lineTo(x + 32, y + 16);
    context.lineTo(x - 32, y + 16);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.shipSail;
    context.beginPath();
    context.moveTo(x, y - 44);
    context.lineTo(x + 30, y - 2);
    context.lineTo(x, y - 2);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.shipHull;
    context.fillRect(x - 2, y - 48, 4, 48);
  }

  function drawSand(state) {
    context.fillStyle = PALETTE.sand;
    context.beginPath();
    context.moveTo(0, SHORE_Y);
    context.quadraticCurveTo(FIELD.width * 0.3, SHORE_Y - 26, FIELD.width * 0.62, SHORE_Y - 6);
    context.quadraticCurveTo(FIELD.width * 0.85, SHORE_Y + 8, FIELD.width, SHORE_Y - 4);
    context.lineTo(FIELD.width, FIELD.height);
    context.lineTo(0, FIELD.height);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.sandLight;
    ellipse(330, 620, 220, 26, 0);
    ellipse(980, 660, 260, 30, 0);
    for (const grain of state.grains) {
      context.fillStyle = grain.r > 2 ? PALETTE.sandDark : PALETTE.sandLight;
      circle(grain.x, grain.y, grain.r);
    }
    for (const shell of state.shells) {
      context.fillStyle = shell.hue === 0 ? '#f2a7c3' : shell.hue === 1 ? '#fff3e0' : '#c3e5f2';
      ellipse(shell.x, shell.y, shell.r, shell.r * 0.7, 0.4);
    }
  }

  function drawPalm() {
    context.strokeStyle = PALETTE.palmTrunk;
    context.lineWidth = 20;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(PALM.baseX, PALM.baseY);
    context.quadraticCurveTo(PALM.baseX + 26, 380, PALM.crownX, PALM.crownY + 18);
    context.stroke();
    // Fronds fanning from the crown.
    context.fillStyle = PALETTE.palmLeaf;
    const fronds = [
      [-1.15, 150], [-0.7, 165], [-0.25, 150], [0.25, 155], [0.7, 160], [1.15, 140],
    ];
    for (const [angle, length] of fronds) {
      context.beginPath();
      context.ellipse(
        PALM.crownX + Math.cos(angle) * length * 0.5,
        PALM.crownY + Math.sin(angle) * length * 0.45 + 14,
        length / 2, 16, angle, 0, Math.PI * 2,
      );
      context.fill();
    }
    context.fillStyle = PALETTE.palmLeafDark;
    ellipse(PALM.crownX - 40, PALM.crownY + 34, 52, 13, -0.5);
    // Coconuts tucked under the crown.
    context.fillStyle = '#6b4423';
    circle(PALM.crownX - 14, PALM.crownY + 30, 11);
    circle(PALM.crownX + 10, PALM.crownY + 34, 10);
  }

  function drawChest(state) {
    const x = CHEST.x;
    const y = CHEST.y;
    // Sand heaped over the buried half.
    context.fillStyle = PALETTE.sandDark;
    ellipse(x + CHEST.width / 2, y + CHEST.height - 6, CHEST.width / 2 + 12, 16, 0);
    context.fillStyle = PALETTE.chestWood;
    roundRect(x, y, CHEST.width, CHEST.height, 8);
    context.fillStyle = PALETTE.chestWoodDark;
    context.fillRect(x, y + CHEST.height * 0.45, CHEST.width, 6);
    // The lid: shut while the chest is closed, thrown open once it is.
    context.fillStyle = state.flags.chest ? PALETTE.chestWoodDark : PALETTE.chestWood;
    if (state.flags.chest) {
      context.save();
      context.translate(x + 10, y + 8);
      context.rotate(-0.9);
      roundRect(0, -26, CHEST.width - 20, 30, 8);
      context.restore();
      context.fillStyle = '#2b2118';
      roundRect(x + 12, y + 10, CHEST.width - 24, 22, 6);
    } else {
      roundRect(x + 4, y - 16, CHEST.width - 8, 30, 12);
    }
    context.fillStyle = PALETTE.chestMetal;
    context.fillRect(x + CHEST.width / 2 - 8, y - 16, 16, CHEST.height + 16);
    circle(x + CHEST.width / 2, y + CHEST.height * 0.42, 7);
  }

  function drawBottle(state) {
    if (state.flags.bottle) return;
    const x = BOTTLE.x;
    const y = BOTTLE.y;
    context.fillStyle = PALETTE.bottleGlass;
    roundRect(x, y + 14, BOTTLE.width, 30, 12);
    context.fillRect(x + 22, y, 18, 20);
    context.fillStyle = PALETTE.bottleGlassDark;
    roundRect(x + 6, y + 20, BOTTLE.width - 12, 8, 4);
    // The rolled letter inside, just visible through the glass.
    context.fillStyle = '#fff8e1';
    context.fillRect(x + 14, y + 20, 34, 16);
    context.fillStyle = '#8d6e63';
    context.fillRect(x + 38, y, 10, 8);
  }

  function drawFirepit(state) {
    const cx = FIREPIT.x + FIREPIT.width / 2;
    const cy = FIREPIT.y + FIREPIT.height - 14;
    // A ring of stones.
    context.fillStyle = PALETTE.fireStone;
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      circle(cx + Math.cos(angle) * 52, cy + Math.sin(angle) * 16, 11);
    }
    // Crossed logs.
    context.strokeStyle = PALETTE.fireLog;
    context.lineWidth = 10;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 34, cy + 8);
    context.lineTo(cx + 34, cy - 8);
    context.moveTo(cx + 34, cy + 8);
    context.lineTo(cx - 34, cy - 8);
    context.stroke();
    // Dry palm leaves, once the palm has been shaken.
    if (state.flags.palm && !state.flags.fire) {
      context.fillStyle = PALETTE.fireLeaf;
      for (let index = 0; index < 7; index += 1) {
        ellipse(cx - 30 + index * 10, cy + 2 - (index % 3) * 4, 12, 5, (index % 2 === 0 ? 0.4 : -0.4));
      }
    }
    if (!state.flags.fire) return;
    // Flames that flicker with the play time, and smoke rising off them.
    const flick = Math.sin(state.flame * 9) * 4 + Math.sin(state.flame * 23) * 2;
    context.fillStyle = PALETTE.flameOuter;
    context.beginPath();
    context.moveTo(cx - 26, cy);
    context.quadraticCurveTo(cx - 30, cy - 52 - flick, cx, cy - 66 - flick);
    context.quadraticCurveTo(cx + 30, cy - 52 + flick, cx + 26, cy);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.flameInner;
    context.beginPath();
    context.moveTo(cx - 14, cy);
    context.quadraticCurveTo(cx - 16, cy - 30 - flick, cx, cy - 42 - flick);
    context.quadraticCurveTo(cx + 16, cy - 30 + flick, cx + 14, cy);
    context.closePath();
    context.fill();
    const glow = context.createRadialGradient(cx, cy - 30, 4, cx, cy - 30, 110);
    glow.addColorStop(0, 'rgba(255, 180, 60, 0.35)');
    glow.addColorStop(1, 'rgba(255, 180, 60, 0)');
    context.fillStyle = glow;
    context.fillRect(cx - 110, cy - 140, 220, 220);
    context.fillStyle = 'rgba(184, 190, 198, 0.75)';
    for (let index = 0; index < 3; index += 1) {
      const rise = ((state.smoke * 22 + index * 34) % 110);
      circle(cx - 14 + index * 14 + Math.sin(state.smoke + index) * 6, cy - 60 - rise, 9 + rise * 0.12);
    }
  }

  function drawCastaway(state) {
    const x = CASTAWAY.x;
    const top = CASTAWAY.y;
    const h = CASTAWAY.height;
    const bob = Math.sin(state.elapsed * 1.6) * 2;
    context.fillStyle = PALETTE.silhouette;
    // Legs, torso, arms and head: one dark shape that reads by silhouette.
    context.fillRect(x - 16, top + h * 0.62 + bob, 12, h * 0.36);
    context.fillRect(x + 4, top + h * 0.62 + bob, 12, h * 0.36);
    roundRect(x - 20, top + h * 0.3 + bob, 40, h * 0.36, 10);
    context.save();
    context.translate(x - 20, top + h * 0.34 + bob);
    context.rotate(0.5);
    roundRect(-6, -4, 12, h * 0.34, 6);
    context.restore();
    context.save();
    context.translate(x + 20, top + h * 0.34 + bob);
    context.rotate(-0.35);
    roundRect(-6, -4, 12, h * 0.3, 6);
    context.restore();
    circle(x, top + h * 0.16 + bob, 15);
    // A pale headband and a light shirt rim, so the dark shape never melts into the sea.
    context.strokeStyle = PALETTE.silhouetteRim;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x, top + h * 0.16 + bob, 15, Math.PI * 1.1, Math.PI * 1.9);
    context.stroke();
    context.fillStyle = '#f7f3e8';
    roundRect(x - 20, top + h * 0.3 + bob, 40, 8, 4);
  }

  function drawParrot(state) {
    const bob = Math.sin(state.parrotBob * 3) * 4;
    const x = PARROT.x;
    const y = PARROT.y + bob;
    context.fillStyle = PALETTE.parrotTail;
    context.beginPath();
    context.moveTo(x - 6, y + 22);
    context.lineTo(x - 26, y + 46);
    context.lineTo(x - 2, y + 40);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.parrotBody;
    ellipse(x, y, 20, 26, 0.15);
    context.fillStyle = PALETTE.parrotWing;
    ellipse(x - 8, y + 2, 12, 20, 0.5);
    circle(x + 8, y - 22, 13);
    context.fillStyle = PALETTE.parrotBeak;
    context.beginPath();
    context.moveTo(x + 16, y - 26);
    context.lineTo(x + 32, y - 20);
    context.lineTo(x + 16, y - 16);
    context.closePath();
    context.fill();
    context.fillStyle = '#1c2733';
    circle(x + 12, y - 26, 2.5);
  }

  function drawHotspots(state, focusIndex) {
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 3);
    for (let index = 0; index < HOTSPOTS.length; index += 1) {
      const spot = HOTSPOTS[index];
      const isHover = state.hoverId === spot.id;
      const isFocus = index === focusIndex;
      // A soft pulsing ring on every usable hotspot, so each one looks clickable.
      context.strokeStyle = `rgba(244, 213, 141, ${0.35 + pulse * 0.4})`;
      context.lineWidth = isHover || isFocus ? 4 : 2;
      context.setLineDash([8, 6]);
      context.beginPath();
      context.ellipse(
        spot.x + spot.width / 2, spot.y + spot.height / 2,
        spot.width / 2 + 4, spot.height / 2 + 4, 0, 0, Math.PI * 2,
      );
      context.stroke();
      context.setLineDash([]);
      if (isHover || isFocus) {
        text(spot.label, spot.x + spot.width / 2, spot.y - 10, 20, PALETTE.gold, 'center');
      }
    }
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text(GOAL_TEXT, 24, 18, 22, PALETTE.text, 'left');
    const left = Math.max(0, Math.ceil(300 - state.elapsed));
    const minutes = Math.floor(left / 60);
    const seconds = String(left % 60).padStart(2, '0');
    text(timeLabel(`Senja dalam ${minutes}:${seconds}`), FIELD.width - 24, 18, 22, state.sun > 0.75 ? PALETTE.danger : PALETTE.text, 'right');
  }

  function drawDialogue(state) {
    const box = DIALOGUE_BOX;
    context.fillStyle = 'rgba(28, 39, 51, 0.92)';
    roundRect(box.x, box.y, box.width, box.height, 12);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(box.x, box.y, box.width, box.height, 12);
    context.stroke();
    if (state.dialogue.text === '') {
      context.textBaseline = 'alphabetic';
      text(DIALOGUE_HINT, box.x + 24, box.y + 52, 20, PALETTE.muted, 'left');
      return;
    }
    context.textBaseline = 'alphabetic';
    if (state.dialogue.speaker !== '') text(state.dialogue.speaker, box.x + 24, box.y + 30, 20, PALETTE.gold, 'left');
    const lines = wrapText(state.dialogue.text, box.width - 48, 20);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], box.x + 24, box.y + 56 + index * 24, 20, PALETTE.text, 'left');
    }
  }

  function drawInventory(state) {
    const strip = INVENTORY_STRIP;
    context.fillStyle = 'rgba(28, 39, 51, 0.92)';
    roundRect(strip.x, strip.y, strip.width, strip.height, 12);
    context.textBaseline = 'alphabetic';
    text('Inventory', strip.x + 16, strip.y + 32, 18, PALETTE.muted, 'left');
    for (let index = 0; index < 2; index += 1) {
      const rect = slotRect(index);
      const x = rect.x;
      const y = rect.y;
      const item = state.inventory[index];
      const selected = item !== undefined && state.selected === item;
      context.fillStyle = selected ? '#3a4a5c' : '#232f3d';
      roundRect(x, y, SLOT_WIDTH, SLOT_HEIGHT, 8);
      context.strokeStyle = selected ? PALETTE.gold : '#4a5a6c';
      context.lineWidth = selected ? 3 : 1;
      context.beginPath();
      context.roundRect(x, y, SLOT_WIDTH, SLOT_HEIGHT, 8);
      context.stroke();
      if (item === undefined) {
        context.setLineDash([4, 4]);
        context.strokeStyle = '#4a5a6c';
        context.beginPath();
        context.roundRect(x + 6, y + 6, SLOT_WIDTH - 12, SLOT_HEIGHT - 12, 6);
        context.stroke();
        context.setLineDash([]);
        continue;
      }
      if (item === ITEM_LETTER) {
        context.fillStyle = '#fff8e1';
        roundRect(x + 12, y + 10, 26, 20, 3);
        context.strokeStyle = '#8d6e63';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x + 12, y + 12);
        context.lineTo(x + 25, y + 22);
        context.lineTo(x + 38, y + 12);
        context.stroke();
      } else if (item === ITEM_FLINT) {
        context.fillStyle = '#6b7280';
        context.beginPath();
        context.moveTo(x + 12, y + 30);
        context.lineTo(x + 20, y + 10);
        context.lineTo(x + 34, y + 12);
        context.lineTo(x + 40, y + 30);
        context.closePath();
        context.fill();
        context.fillStyle = '#9ca3af';
        context.beginPath();
        context.moveTo(x + 20, y + 10);
        context.lineTo(x + 26, y + 18);
        context.lineTo(x + 20, y + 26);
        context.closePath();
        context.fill();
      }
      text(ITEMS[index].label, x + 48, y + 27, 18, PALETTE.text, 'left');
    }
    text('1/2: pilih benda  •  R: mulai ulang', strip.x + strip.width - 16, strip.y + 32, 16, PALETTE.muted, 'right');
  }

  function drawPanel(title, lines, prompt) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(28, 39, 51, 0.95)';
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(x, y, PANEL.width, height, 16);
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 48, PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 40, 24, PALETTE.gold, 'center');
  }

  const TITLE_LINES = [
    'Seorang yang terdampar menemukan botol berisi surat.',
    'Baca suratnya, kumpulkan yang dibutuhkan,',
    'dan nyalakan api sinyal sebelum malam tiba.',
    '',
  ];
  const PAUSED_LINES = ['Matahari menunggu sebentar.'];
  const WIN_LINES = [
    'Kapal melihat asap sinyalmu dan berbelok ke pulau.',
    'Kamu diselamatkan!',
    '',
  ];
  const OVER_LINES = [
    'Malam tiba dan kapal lewat tanpa melihatmu.',
    'Coba lagi — kali ini lebih cepat.',
    '',
  ];

  /** Paint one frame: the island, then the HUD, the dialogue, the inventory, or a panel. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(state);
    drawSea(state);
    drawSand(state);
    drawPalm();
    drawChest(state);
    drawBottle(state);
    drawFirepit(state);
    drawCastaway(state);
    drawParrot(state);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[3] = best > 0 ? `Penyelamatan tercepat: ${best} detik` : 'Sebuah game point-and-click.';
      drawPanel('PULAU KARANG', TITLE_LINES, 'Klik atau tekan Spasi untuk mulai');
      return;
    }
    drawHotspots(state, state.focusIndex);
    drawHud(state);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_PAUSED) drawPanel('Jeda', PAUSED_LINES, 'Tekan P untuk lanjut');
    else if (screen === SCREEN_WIN) {
      WIN_LINES[2] = best > 0 ? `Penyelamatan tercepat: ${best} detik` : '';
      drawPanel('Kamu diselamatkan!', WIN_LINES, 'Tekan Spasi atau klik untuk bermain lagi');
    } else if (screen === SCREEN_OVER) {
      drawPanel('Malam tiba...', OVER_LINES, 'Tekan Spasi atau klik untuk coba lagi');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
