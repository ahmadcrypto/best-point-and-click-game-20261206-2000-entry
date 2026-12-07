// Pointer and keyboard input for a point-and-click game. The mouse (or a finger) is the main
// control: moving it hovers a hotspot, clicking it uses the hotspot, and clicking an inventory
// slot selects or reads that object. The keyboard plays the same game: Tab or the arrow keys move
// the focus between hotspots, Enter or Space activates the focused one, 1 and 2 pick an inventory
// object, P pauses, R restarts. One-shot presses are queued as bit flags and taken once by the
// loop, so a press between two frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

const CONFIRM_KEYS = new Set(['Space', 'Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const RESTART_KEYS = new Set(['KeyR']);
const NEXT_KEYS = new Set(['Tab', 'ArrowRight', 'ArrowDown']);
const PREV_KEYS = new Set(['ArrowLeft', 'ArrowUp']);

export function createInput(canvas) {
  let actions = 0;
  let pointer = { x: -1, y: -1, inside: false };
  let click = null;
  let focusStep = 0;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (RESTART_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (NEXT_KEYS.has(event.code)) {
      if (!event.repeat) focusStep += 1;
    } else if (PREV_KEYS.has(event.code)) {
      if (!event.repeat) focusStep -= 1;
    } else if (event.code === 'Digit1' || event.code === 'Digit2') {
      if (!event.repeat) focusStep = 0;
      click = { kind: 'slot', index: Number(event.code.slice(-1)) - 1 };
    } else {
      return;
    }
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    pointer = { ...toField(event), inside: true };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = { x: -1, y: -1, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    click = { kind: 'point', ...toField(event) };
  });
  // A right-click menu would break the flow of a mouse game: keep the canvas clean.
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  return {
    /** Where the pointer is in field coordinates, and whether it is over the canvas. */
    pointer() {
      return pointer;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** How many steps the hotspot focus moved since the last call (Tab / arrow keys). */
    takeFocusStep() {
      const taken = focusStep;
      focusStep = 0;
      return taken;
    },
    /** The click since the last call, if any: a point {kind:'point', x, y} or a slot {kind:'slot', index}. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
  };
}
