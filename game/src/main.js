// Lantern Clash — entry point. The screens (title, select, fight, pause) and
// the fixed-step loop; ?shot=title|fight|clash|ko renders one staged frame for
// screenshots instead of running the loop.

import { ARENAS, CANVAS_H, CANVAS_W, FIGHTERS, STEP } from './config.js';
import { Keyboard, Mouse, blankInput } from './input.js';
import { Match, PHASE_MATCH_END } from './match.js';
import { autopilot } from './ai.js';
import { drawMatch, drawSelect, drawTitle } from './render.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;

/** The whole game state: which screen, the selection, the live match, the CPU flag. */
const game = {
  screen: 'title',
  sel: { a: 0, b: 1, arena: 0, cpu: false },
  match: null,
  paused: false,
  time: 0,
};

const keyboard = new Keyboard();
const mouse = new Mouse(canvas);
keyboard.attach();
mouse.attach();

/** Start a bout from the current selection. */
function startMatch() {
  keyboard.pressed.clear();
  keyboard.anyPressed.clear();
  game.match = new Match(game.sel.a, game.sel.b, game.sel.arena, (seed * 7919) >>> 0);
  game.screen = 'fight';
  game.paused = false;
  sfx.bell();
}

/** One fixed step of the live game, from keyboard input. */
function stepLive() {
  keyboard.poll();
  if (game.screen !== 'fight' || !game.match || game.paused) return;
  const inputA = keyboard.p1;
  const inputB = game.sel.cpu ? autopilot(game.match.b, game.match.a, game.match.rng, 0.7) : keyboard.p2;
  const before = game.match.events.length;
  game.match.step(inputA, inputB);
  const fresh = game.match.events.slice(before);
  for (const e of fresh) {
    if (e.type === 'hit') sfx.hit();
    else if (e.type === 'blocked') sfx.block();
    else if (e.type === 'ko') sfx.ko();
  }
  if (game.match.phase === PHASE_MATCH_END && game.match.phaseFrames === 1) sfx.ko();
}

/** Handle menu keys and clicks for the title and select screens. */
function stepMenus() {
  const clicks = mouse.takeClicks();
  const enter = keyboard.takeAny(['Enter', 'Space', 'NumpadEnter']);
  if (game.screen === 'title') {
    if (enter || clicks.length > 0) {
      game.screen = 'select';
      sfx.select();
    }
    return;
  }
  if (game.screen === 'select') {
    const sel = game.sel;
    if (keyboard.takeAny(['KeyA', 'ArrowLeft'])) {
      sel.a = (sel.a + FIGHTERS.length - 1) % FIGHTERS.length;
      sfx.select();
    }
    if (keyboard.takeAny(['KeyD', 'ArrowRight'])) {
      sel.a = (sel.a + 1) % FIGHTERS.length;
      sfx.select();
    }
    if (keyboard.takeAny(['KeyW', 'ArrowUp'])) {
      sel.b = (sel.b + FIGHTERS.length - 1) % FIGHTERS.length;
      sfx.select();
    }
    if (keyboard.takeAny(['KeyS', 'ArrowDown'])) {
      sel.b = (sel.b + 1) % FIGHTERS.length;
      sfx.select();
    }
    if (keyboard.takeAny(['KeyQ'])) {
      sel.arena = (sel.arena + ARENAS.length - 1) % ARENAS.length;
      sfx.select();
    }
    if (keyboard.takeAny(['KeyE'])) {
      sel.arena = (sel.arena + 1) % ARENAS.length;
      sfx.select();
    }
    if (keyboard.takeAny(['KeyC'])) {
      sel.cpu = !sel.cpu;
      sfx.select();
    }
    for (const c of clicks) {
      if (c.y >= 140 && c.y < 140 + 4 * 62) {
        const row = Math.floor((c.y - 140) / 62);
        if (c.x < 640) sel.a = row;
        else sel.b = row;
        sfx.select();
      } else if (c.y > 380) {
        startMatch();
        return;
      }
    }
    if (enter) startMatch();
    return;
  }
  if (game.screen === 'fight' && game.match) {
    if (keyboard.takeAny(['KeyP', 'Escape'])) {
      game.paused = !game.paused;
      sfx.select();
    }
    if (game.match.phase === PHASE_MATCH_END && (enter || clicks.length > 0)) {
      startMatch();
    }
  }
}

/** Draw the current screen. */
function draw() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (game.screen === 'title') {
    drawTitle(ctx, game.time);
  } else if (game.screen === 'select') {
    drawSelect(ctx, game.sel, game.time);
  } else if (game.match) {
    drawMatch(ctx, game.match, game.time);
    if (game.paused) {
      ctx.fillStyle = 'rgba(8,6,16,0.6)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 48px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', CANVAS_W / 2, 220);
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.fillText('P or Esc to resume', CANVAS_W / 2, 260);
    }
  }
}

// Screenshot mode: stage one scene, draw it once, and stop — the frame the
// headless browser captures is a real render of the game's own code.
if (params.has('shot')) {
  const staged = stageShot(params.get('shot'), seed);
  game.match = staged.match;
  game.time = staged.time;
  if (staged.screen === 'title') drawTitle(ctx, game.time);
  else drawMatch(ctx, game.match, game.time);
  document.title = 'Lantern Clash — shot';
  window.__shotReady = true;
} else {
  // The live game: a fixed-step accumulator on requestAnimationFrame.
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      game.time += STEP;
      stepMenus();
      stepLive();
    }
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
