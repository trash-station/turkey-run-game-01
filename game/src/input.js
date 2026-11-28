// Keyboard and mouse, read as edge-triggered actions plus a held direction.
// Space / ArrowUp / W / click = jump. ArrowDown / S = slide. Shift / X /
// right-click = dash. Enter / R / click = confirm (start, restart). P / Escape
// = pause. M = mute. The game reads actions once a frame with takeActions().
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_DASH = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);
const CONFIRM_KEYS = new Set(['Enter', 'KeyR']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const MUTE_KEYS = new Set(['KeyM']);

export function createInput(canvas) {
  let pending = 0;
  const held = new Set();

  function press(action) {
    pending |= action;
  }

  function onKeyDown(event) {
    if (JUMP_KEYS.has(event.code)) { press(ACTION_JUMP); event.preventDefault(); }
    else if (SLIDE_KEYS.has(event.code)) { press(ACTION_SLIDE); held.add(ACTION_SLIDE); event.preventDefault(); }
    else if (DASH_KEYS.has(event.code)) { press(ACTION_DASH); event.preventDefault(); }
    else if (CONFIRM_KEYS.has(event.code)) { press(ACTION_CONFIRM); event.preventDefault(); }
    else if (PAUSE_KEYS.has(event.code)) { press(ACTION_PAUSE); event.preventDefault(); }
    else if (MUTE_KEYS.has(event.code)) { press(ACTION_MUTE); }
  }

  function onKeyUp(event) {
    if (SLIDE_KEYS.has(event.code)) held.delete(ACTION_SLIDE);
  }

  function onMouseDown(event) {
    if (event.button === 2) { press(ACTION_DASH); return; }
    press(ACTION_JUMP);
    press(ACTION_CONFIRM);
  }

  function onContextMenu(event) {
    event.preventDefault();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('contextmenu', onContextMenu);

  return {
    /** Actions pressed since the last call (each bit once). */
    takeActions() {
      const actions = pending;
      pending = 0;
      return actions;
    },
    /** Whether the slide key is held right now. */
    sliding() {
      return held.has(ACTION_SLIDE);
    },
  };
}
