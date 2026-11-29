// Keyboard + mouse input. Two players share one keyboard; the mouse clicks menu
// buttons. The shape of a frame's input: { left, right, jump, block, jab, cross,
// kick, sweep, uppercut, spirit } — move keys are edge-triggered (pressed this frame).

const P1_KEYS = {
  KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'block',
  KeyF: 'jab', KeyG: 'cross', KeyH: 'kick', KeyJ: 'sweep', KeyK: 'uppercut', KeyL: 'spirit',
};
const P2_KEYS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'block',
  Numpad1: 'jab', Numpad2: 'cross', Numpad3: 'kick', Numpad0: 'sweep',
  NumpadEnter: 'uppercut', NumpadAdd: 'spirit',
  Digit1: 'jab', Digit2: 'cross', Digit3: 'kick', Digit0: 'sweep',
  Comma: 'uppercut', Period: 'spirit',
};
const HELD = new Set(['left', 'right', 'jump', 'block']);

/** A fresh, all-released input frame. */
export function blankInput() {
  return { left: false, right: false, jump: false, block: false, jab: false, cross: false, kick: false, sweep: false, uppercut: false, spirit: false };
}

/** Keyboard state for both players, with edge detection on the move keys. */
export class Keyboard {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.p1 = blankInput();
    this.p2 = blankInput();
    this.anyPressed = new Set();
    this.onKeyDown = (event) => {
      if (event.repeat) return;
      this.down.add(event.code);
      this.pressed.add(event.code);
      this.anyPressed.add(event.code);
      if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    };
    this.onKeyUp = (event) => {
      this.down.delete(event.code);
    };
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  /** Fold the raw keys into this frame's P1/P2 inputs; call once per step. */
  poll() {
    for (const player of ['p1', 'p2']) {
      const map = player === 'p1' ? P1_KEYS : P2_KEYS;
      const out = this[player];
      for (const key of Object.keys(out)) out[key] = false;
      for (const [code, action] of Object.entries(map)) {
        if (HELD.has(action)) out[action] = this.down.has(code);
        else if (this.pressed.has(code)) out[action] = true;
      }
    }
    this.pressed.clear();
  }

  /** True when any of these codes was pressed since the last check; clears them. */
  takeAny(codes) {
    let hit = false;
    for (const code of codes) {
      if (this.anyPressed.has(code)) hit = true;
    }
    this.anyPressed.clear();
    return hit;
  }
}

/** Mouse clicks, reported as canvas coordinates, one per click. */
export class Mouse {
  constructor(canvas) {
    this.canvas = canvas;
    this.clicks = [];
    this.onClick = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * this.canvas.width;
      const y = ((event.clientY - rect.top) / rect.height) * this.canvas.height;
      this.clicks.push({ x, y });
    };
  }

  attach() {
    this.canvas.addEventListener('click', this.onClick);
  }

  detach() {
    this.canvas.removeEventListener('click', this.onClick);
  }

  /** Take and clear the clicks since the last call. */
  takeClicks() {
    const out = this.clicks;
    this.clicks = [];
    return out;
  }
}
