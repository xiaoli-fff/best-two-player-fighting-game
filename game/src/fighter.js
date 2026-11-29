// One fighter: position, physics, the six-move state machine, health and meter.
// A fighter is a small state machine — idle, walk, jump, attack, block, hit, down,
// ko, win — driven one fixed step at a time so replays are deterministic.

import { ARENA_W, CANVAS_W, GROUND_Y, GRAVITY, MOVE_DEFS, MOVE_ORDER, STEP } from './config.js';

const MIN_X = (CANVAS_W - ARENA_W) / 2 + 40;
const MAX_X = (CANVAS_W + ARENA_W) / 2 - 40;

/** The move table for one fighter, scaled by that fighter's damage and reach. */
export function movesFor(fighterDef) {
  const out = {};
  for (const key of MOVE_ORDER) {
    const base = MOVE_DEFS[key];
    out[key] = {
      ...base,
      range: Math.round(base.range * fighterDef.range),
      damage: Math.max(1, Math.round(base.damage * fighterDef.dmg)),
    };
  }
  return out;
}

/** A fighter standing at `x`, facing right (1) or left (-1). */
export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.moves = movesFor(def);
    this.x = x;
    this.y = 0; // height above the ground
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.meter = 0;
    this.state = 'idle';
    this.stateFrames = 0;
    this.move = null;
    this.moveFrame = 0;
    this.hitDone = false;
    this.hitstop = 0;
    this.stun = 0;
    this.roundsWon = 0;
    this.onGround = true;
    this.flash = 0;
    this.walkCycle = 0;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'down' || this.state === 'ko';
  }

  get blocking() {
    return this.state === 'block';
  }

  /** The attack hitbox while a move is in its active frames, else null. */
  attackBox() {
    if (this.state !== 'attack' || !this.move) return null;
    const move = this.moves[this.move];
    const rel = this.moveFrame - move.startup;
    if (rel < 0 || rel >= move.active) return null;
    const reach = move.range + 34 * this.def.bulk;
    return {
      x: this.x + (this.facing * reach) / 2,
      half: reach / 2,
      y: this.y + (move.launch ? 40 : 62),
      halfY: move.launch ? 62 : 42,
    };
  }

  /** Start a move, if the fighter is free to act. Returns the move or null. */
  startMove(key) {
    if (this.busy || this.state === 'win') return null;
    const move = this.moves[key];
    if (key === 'spirit' && this.meter < (move.cost ?? 0)) return null;
    if (key === 'spirit') this.meter -= move.cost;
    this.state = 'attack';
    this.move = key;
    this.moveFrame = 0;
    this.stateFrames = 0;
    this.hitDone = false;
    this.vx = 0;
    return move;
  }

  /** Take a hit: damage, stun, knockback; returns 'hit' or 'blocked'. */
  takeHit(move, attacker, blocked) {
    if (blocked) {
      this.hp = Math.max(0, this.hp - 1);
      this.stun = 8;
      this.vx = attacker.facing * 60;
      this.meter = Math.min(100, this.meter + 4);
      return 'blocked';
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.flash = 6;
    this.meter = Math.min(100, this.meter + 5);
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateFrames = 0;
      this.vx = attacker.facing * 320;
      this.vy = 260;
      this.onGround = false;
      return 'ko';
    }
    if (move.knockdown || move.launch) {
      this.state = 'down';
      this.stateFrames = 0;
      this.vy = move.launch ? 520 : 160;
      this.vx = attacker.facing * (move.launch ? 260 : 300);
      this.onGround = false;
      this.stun = move.launch ? 34 : 30;
    } else {
      this.state = 'hit';
      this.stateFrames = 0;
      this.stun = 8 + move.damage;
      this.vx = attacker.facing * move.knockback;
    }
    return 'hit';
  }

  /** One fixed step of the fighter, given this frame's input and the opponent. */
  step(input, opponent) {
    if (this.hitstop > 0) {
      this.hitstop -= 1;
      return;
    }
    this.stateFrames += 1;
    if (this.flash > 0) this.flash -= 1;

    if (this.state === 'ko') {
      this.vy -= GRAVITY * STEP;
      this.y += this.vy * STEP;
      this.x += this.vx * STEP;
      this.vx *= 0.92;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.vx = 0;
        this.onGround = true;
      }
      this.x = Math.max(MIN_X, Math.min(MAX_X, this.x));
      return;
    }
    if (this.state === 'down') {
      this.vy -= GRAVITY * STEP;
      this.y += this.vy * STEP;
      this.x += this.vx * STEP;
      this.vx *= 0.94;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.onGround = true;
      }
      if (this.stateFrames >= this.stun + 26) {
        this.state = 'idle';
        this.stateFrames = 0;
      }
      this.x = Math.max(MIN_X, Math.min(MAX_X, this.x));
      return;
    }
    if (this.state === 'hit') {
      this.x += this.vx * STEP;
      this.vx *= 0.86;
      if (this.stateFrames >= this.stun) {
        this.state = 'idle';
        this.stateFrames = 0;
      }
      this.x = Math.max(MIN_X, Math.min(MAX_X, this.x));
      return;
    }
    if (this.state === 'attack') {
      const move = this.moves[this.move];
      this.moveFrame += 1;
      const total = move.startup + move.active + move.recovery;
      if (this.moveFrame >= total) {
        this.state = 'idle';
        this.stateFrames = 0;
        this.move = null;
      }
      this.x = Math.max(MIN_X, Math.min(MAX_X, this.x));
      return;
    }

    // Free to act: face the opponent, walk, jump, block, or start a move.
    this.facing = opponent.x >= this.x ? 1 : -1;
    if (input.block && this.onGround) {
      this.state = 'block';
      this.stateFrames = 0;
      this.vx = 0;
      return;
    }
    if (this.state === 'block') {
      if (!input.block) {
        this.state = 'idle';
        this.stateFrames = 0;
      }
      return;
    }
    let speed = 0;
    if (input.left) speed -= this.def.speed;
    if (input.right) speed += this.def.speed;
    if (this.onGround) {
      if (speed !== 0) {
        this.state = 'walk';
        this.walkCycle += 1;
      } else {
        this.state = 'idle';
      }
    }
    this.vx = speed;
    if (input.jump && this.onGround) {
      this.vy = this.def.jump;
      this.onGround = false;
      this.state = 'jump';
      this.stateFrames = 0;
    }
    for (const key of MOVE_ORDER) {
      if (input[key]) {
        this.startMove(key);
        break;
      }
    }

    // Gravity and ground: y is height above the ground, so gravity pulls vy down.
    if (!this.onGround || this.vy !== 0) {
      this.vy -= GRAVITY * STEP;
      this.y += this.vy * STEP;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateFrames = 0;
        }
      }
    }
    this.x += this.vx * STEP;
    this.x = Math.max(MIN_X, Math.min(MAX_X, this.x));

    // Never overlap the opponent: push apart.
    const gap = 46 * this.def.bulk + 46 * opponent.def.bulk;
    const dx = this.x - opponent.x;
    if (Math.abs(dx) < gap && this.y < 60 && opponent.y < 60) {
      const push = (gap - Math.abs(dx)) / 2;
      this.x += dx >= 0 ? push : -push;
      this.x = Math.max(MIN_X, Math.min(MAX_X, this.x));
    }
  }

  /** Reset for a new round, keeping the rounds won. */
  resetForRound(x, facing) {
    this.x = x;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.meter = Math.max(0, this.meter - 25);
    this.state = 'idle';
    this.stateFrames = 0;
    this.move = null;
    this.hitDone = false;
    this.hitstop = 0;
    this.stun = 0;
    this.onGround = true;
    this.flash = 0;
  }
}
