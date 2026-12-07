// The game's rules and state, with no drawing and no browser in it: the island, its hotspots,
// the two inventory objects, the dialogue, the sun that sets, and the win and lose conditions.
// step() advances one fixed step and returns what happened as bit flags, so the caller can react
// without the world knowing about screens or sound. Nothing here allocates after createWorld
// returns, except the short dialogue strings it hands out.

import {
  BOTTLE,
  CASTAWAY,
  CHEST,
  FIREPIT,
  FIELD,
  HOTSPOTS,
  ITEM_FLINT,
  ITEM_LETTER,
  LETTER_TEXT,
  PALM,
  PARROT,
  PARROT_LINES,
  SHIP,
  SUN_SECONDS,
} from './config.js';
import { range } from './random.js';

export const EVENT_PICKUP = 1;
export const EVENT_DIALOGUE = 2;
export const EVENT_FIRE = 4;
export const EVENT_WIN = 8;
export const EVENT_LOSE = 16;

/** The dialogue box and the inventory strip, in field coordinates; the renderer draws them. */
export const DIALOGUE_BOX = { x: 40, y: 576, width: 1200, height: 84 };
export const INVENTORY_STRIP = { x: 40, y: 668, width: 1200, height: 48 };
export const SLOT_WIDTH = 200;
export const SLOT_HEIGHT = 40;
export const SLOT_GAP = 12;

function inRect(x, y, rect) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

/** The rectangle of inventory slot `index`, shared by the world (clicks) and the renderer.
 * Slots start past the "Inventory" label, which sits at the strip's left end. */
export function slotRect(index) {
  return {
    x: INVENTORY_STRIP.x + 120 + index * (SLOT_WIDTH + SLOT_GAP),
    y: INVENTORY_STRIP.y + 4,
    width: SLOT_WIDTH,
    height: SLOT_HEIGHT,
  };
}

export function createWorld(random) {
  // Sand grains and shells, scattered once so the beach never looks flat.
  const grains = [];
  for (let index = 0; index < 260; index += 1) {
    grains.push({
      x: range(random, 0, FIELD.width),
      y: range(random, 448, 716),
      r: range(random, 1, 2.6),
    });
  }
  const shells = [];
  for (let index = 0; index < 9; index += 1) {
    shells.push({
      x: range(random, 60, FIELD.width - 60),
      y: range(random, 470, 560),
      r: range(random, 4, 8),
      hue: index % 3,
    });
  }

  const state = {
    grains,
    shells,
    flags: { bottle: false, palm: false, chest: false, fire: false },
    inventory: [],
    selected: null,
    dialogue: { speaker: '', text: '' },
    sun: 0,
    elapsed: 0,
    won: false,
    lost: false,
    focusIndex: 0,
    hoverId: null,
    parrotBob: 0,
    flame: 0,
    smoke: 0,
    shipX: SHIP.x,
  };

  function reset() {
    state.flags.bottle = false;
    state.flags.palm = false;
    state.flags.chest = false;
    state.flags.fire = false;
    state.inventory = [];
    state.selected = null;
    state.dialogue = { speaker: '', text: '' };
    state.sun = 0;
    state.elapsed = 0;
    state.won = false;
    state.lost = false;
    state.focusIndex = 0;
    state.hoverId = null;
    state.parrotBob = 0;
    state.flame = 0;
    state.smoke = 0;
    state.shipX = SHIP.x;
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
    return EVENT_DIALOGUE;
  }

  function parrotLine() {
    if (state.flags.fire) return PARROT_LINES.lit;
    if (state.inventory.includes(ITEM_FLINT) && state.flags.palm) return PARROT_LINES.ready;
    if (state.inventory.includes(ITEM_FLINT)) return PARROT_LINES.flint;
    if (state.inventory.includes(ITEM_LETTER)) return PARROT_LINES.letter;
    return PARROT_LINES.start;
  }

  function openBottle() {
    if (state.flags.bottle) return say('', 'Botolnya sudah kosong.');
    state.flags.bottle = true;
    state.inventory.push(ITEM_LETTER);
    return say('Surat', LETTER_TEXT) | EVENT_PICKUP;
  }

  function shakePalm() {
    if (state.flags.palm) return say('', 'Pohon palem itu hanya bergoyang pelan.');
    state.flags.palm = true;
    return say('Aku', 'Daun-daun kering berjatuhan ke dekat tungku api. Bagus, itu bahan bakarnya.');
  }

  function openChest() {
    if (state.flags.chest) return say('', 'Peti itu sudah terbuka dan kosong.');
    state.flags.chest = true;
    state.inventory.push(ITEM_FLINT);
    return say('Aku', 'Di dalam peti berkarat itu ada batu api! Dengan ini aku bisa menyalakan api.') | EVENT_PICKUP;
  }

  function talkParrot() {
    return say('Nuri', parrotLine());
  }

  function useFirepit() {
    if (state.flags.fire) return say('', 'Api sinyal sudah menyala terang. Kapal pasti melihatnya.');
    if (state.selected === ITEM_FLINT && state.flags.palm) {
      state.flags.fire = true;
      state.won = true;
      return say('Aku', 'Api menyala! Asapnya membumbung tinggi — kapal itu pasti melihatnya!') | EVENT_FIRE | EVENT_WIN;
    }
    if (state.selected === ITEM_FLINT) {
      return say('Nuri', 'Kraa! Daun kering dulu! Goyang pohon palem!');
    }
    if (state.inventory.includes(ITEM_FLINT)) {
      return say('', 'Pilih batu api dari inventory dulu, lalu klik tungku api.');
    }
    return say('', 'Tungku api. Aku butuh batu api dan daun kering untuk menyalakannya.');
  }

  const HOTSPOT_ACTIONS = {
    bottle: openBottle,
    palm: shakePalm,
    chest: openChest,
    parrot: talkParrot,
    firepit: useFirepit,
  };

  function hotspotAt(x, y) {
    for (let index = HOTSPOTS.length - 1; index >= 0; index -= 1) {
      const spot = HOTSPOTS[index];
      if (inRect(x, y, spot)) return spot;
    }
    return null;
  }

  /** Click an inventory slot: the letter is read, the flint is picked up or put down. */
  function clickSlot(index) {
    const item = state.inventory[index];
    if (item === undefined) return 0;
    if (item === ITEM_LETTER) return say('Surat', LETTER_TEXT);
    state.selected = state.selected === ITEM_FLINT ? null : ITEM_FLINT;
    return say(
      '',
      state.selected === ITEM_FLINT
        ? 'Batu api di tangan. Sekarang klik tungku api.'
        : 'Batu api disimpan lagi.',
    );
  }

  /** Click anywhere on the field: a hotspot, a slot, the dialogue box, or empty sand. */
  function clickAt(x, y) {
    for (let index = 0; index < 2; index += 1) {
      if (inRect(x, y, slotRect(index))) return clickSlot(index);
    }
    if (inRect(x, y, DIALOGUE_BOX)) {
      state.dialogue = { speaker: '', text: '' };
      return 0;
    }
    const spot = hotspotAt(x, y);
    if (spot === null) {
      state.selected = null;
      return 0;
    }
    state.focusIndex = HOTSPOTS.indexOf(spot);
    return HOTSPOT_ACTIONS[spot.id]();
  }

  /** Move the keyboard focus between hotspots and activate the focused one. */
  function moveFocus(stepCount) {
    const count = HOTSPOTS.length;
    state.focusIndex = ((state.focusIndex + stepCount) % count + count) % count;
    return HOTSPOTS[state.focusIndex];
  }

  function activateFocused() {
    return HOTSPOT_ACTIONS[HOTSPOTS[state.focusIndex].id]();
  }

  /** One fixed step: the sun sinks, the parrot bobs, the fire flickers, the ship sails in. */
  function step(dt) {
    let events = 0;
    if (!state.won && !state.lost) {
      state.elapsed += dt;
      state.sun = Math.min(1, state.elapsed / SUN_SECONDS);
      if (state.sun >= 1) {
        state.lost = true;
        events |= EVENT_LOSE;
      }
    }
    state.parrotBob += dt;
    state.flame += dt;
    state.smoke += dt;
    if (state.won && state.shipX < SHIP.x + 260) state.shipX += 22 * dt;
    return events;
  }

  reset();
  return {
    state,
    reset,
    step,
    clickAt,
    clickSlot,
    hotspotAt,
    moveFocus,
    activateFocused,
    slotRect,
    spots: HOTSPOTS,
    castaway: CASTAWAY,
    parrot: PARROT,
    palm: PALM,
    chest: CHEST,
    bottle: BOTTLE,
    firepit: FIREPIT,
  };
}
