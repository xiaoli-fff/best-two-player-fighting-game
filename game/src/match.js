// A match: two fighters, rounds, the timer, projectiles, hit sparks and the
// event log the renderer and the screenshot scenes read.

import { ARENAS, CANVAS_W, FIGHTERS, GROUND_Y, ROUNDS_TO_WIN, ROUND_TIME, STEP } from './config.js';
import { Fighter } from './fighter.js';
import { mulberry32 } from './random.js';

export const PHASE_INTRO = 'intro';
export const PHASE_FIGHT = 'fight';
export const PHASE_ROUND_END = 'roundEnd';
export const PHASE_MATCH_END = 'matchEnd';

const SPAWN_LEFT = CANVAS_W / 2 - 190;
const SPAWN_RIGHT = CANVAS_W / 2 + 190;

/** A best-of-rounds bout between two fighter ids on one arena. */
export class Match {
  constructor(fighterA, fighterB, arenaIndex, seed) {
    this.arena = ARENAS[arenaIndex % ARENAS.length];
    this.a = new Fighter(FIGHTERS[fighterA], SPAWN_LEFT, 1);
    this.b = new Fighter(FIGHTERS[fighterB], SPAWN_RIGHT, -1);
    this.rng = mulberry32(seed >>> 0);
    this.round = 1;
    this.phase = PHASE_INTRO;
    this.phaseFrames = 0;
    this.timerFrames = Math.round(ROUND_TIME / STEP);
    this.projectiles = [];
    this.sparks = [];
    this.events = [];
    this.winner = null;
    this.roundWinner = null;
    this.rounds = [];
  }

  get timerSeconds() {
    return Math.max(0, Math.ceil(this.timerFrames * STEP));
  }

  /** A hit spark at (x, y): kind 'hit', 'block' or 'ko'. */
  addSpark(x, y, kind) {
    this.sparks.push({ x, y, kind, life: kind === 'ko' ? 26 : 12, max: kind === 'ko' ? 26 : 12 });
  }

  /** Launch a spirit projectile from `owner` toward the opponent. */
  fireProjectile(owner, foe) {
    this.projectiles.push({
      x: owner.x + owner.facing * 50,
      y: GROUND_Y - 62 - owner.y,
      vx: owner.facing * 560,
      owner,
      foe,
      dead: false,
    });
  }

  /** Resolve one fighter's attack against the other this step. */
  resolveAttack(attacker, defender) {
    const box = attacker.attackBox();
    if (!box || attacker.hitDone) return;
    const move = attacker.moves[attacker.move];
    if (move.projectile) {
      if (attacker.moveFrame === move.startup) this.fireProjectile(attacker, defender);
      attacker.hitDone = true;
      return;
    }
    const dx = Math.abs(defender.x - box.x);
    // Both heights are measured above the ground: the defender's body centre
    // sits ~62px above its feet, the attack box at box.y above the attacker's.
    const dy = Math.abs((defender.y + 62) - box.y);
    if (dx > box.half + 30 || dy > box.halfY + 40) return;
    attacker.hitDone = true;
    const blocked = defender.blocking && defender.facing === -attacker.facing;
    const result = defender.takeHit(move, attacker, blocked);
    attacker.meter = Math.min(100, attacker.meter + move.meter);
    attacker.hitstop = move.hitstop;
    defender.hitstop = move.hitstop;
    const sparkX = defender.x - defender.facing * 30;
    this.addSpark(sparkX, GROUND_Y - defender.y - 62, blocked ? 'block' : 'hit');
    this.events.push({ type: result, at: this.round, frame: this.phaseFrames });
    if (result === 'ko') {
      this.addSpark(defender.x, GROUND_Y - defender.y - 70, 'ko');
      this.endRound(attacker, defender);
    }
  }

  /** Move the projectiles and resolve their hits. */
  stepProjectiles() {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      p.x += p.vx * STEP;
      const foe = p.foe;
      // Body centre (screen y) against the projectile's screen y.
      if (Math.abs(foe.x - p.x) < 34 && Math.abs((GROUND_Y - foe.y - 62) - p.y) < 80 && foe.state !== 'ko') {
        const blocked = foe.blocking && foe.facing === -p.owner.facing;
        const move = p.owner.moves.spirit;
        const result = foe.takeHit(move, p.owner, blocked);
        p.owner.meter = Math.min(100, p.owner.meter + 6);
        p.owner.hitstop = Math.max(p.owner.hitstop, 4);
        foe.hitstop = Math.max(foe.hitstop, 4);
        this.addSpark(foe.x - foe.facing * 30, p.y, blocked ? 'block' : 'hit');
        this.events.push({ type: result, at: this.round, frame: this.phaseFrames });
        p.dead = true;
        if (result === 'ko') {
          this.addSpark(foe.x, GROUND_Y - foe.y - 70, 'ko');
          this.endRound(p.owner, foe);
        }
      }
      if (p.x < 20 || p.x > CANVAS_W - 20) p.dead = true;
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
  }

  /** Close the round: the winner takes a round point, or the match ends. */
  endRound(winner, loser) {
    if (this.phase !== PHASE_FIGHT) return;
    this.roundWinner = winner;
    winner.roundsWon += 1;
    this.rounds.push({ round: this.round, winner: winner.def.id, by: loser.hp <= 0 ? 'KO' : 'time' });
    loser.state = loser.hp <= 0 ? 'ko' : loser.state;
    if (winner.roundsWon >= ROUNDS_TO_WIN) {
      winner.state = 'win';
      winner.stateFrames = 0;
      this.winner = winner;
      this.phase = PHASE_MATCH_END;
    } else {
      this.phase = PHASE_ROUND_END;
    }
    this.phaseFrames = 0;
  }

  /** Decide a round on the clock: higher health wins; a tie replays the round. */
  endRoundOnTime() {
    if (this.a.hp === this.b.hp) {
      this.rounds.push({ round: this.round, winner: null, by: 'draw' });
      this.roundWinner = null;
      this.phase = PHASE_ROUND_END;
      this.phaseFrames = 0;
      return;
    }
    const winner = this.a.hp > this.b.hp ? this.a : this.b;
    const loser = winner === this.a ? this.b : this.a;
    this.endRound(winner, loser);
  }

  /** Start the next round after a round-end banner. */
  nextRound() {
    this.round += 1;
    this.a.resetForRound(SPAWN_LEFT, 1);
    this.b.resetForRound(SPAWN_RIGHT, -1);
    this.projectiles = [];
    this.sparks = [];
    this.timerFrames = Math.round(ROUND_TIME / STEP);
    this.roundWinner = null;
    this.phase = PHASE_INTRO;
    this.phaseFrames = 0;
  }

  /** One fixed step of the match, given both players' inputs. */
  step(inputA, inputB) {
    this.phaseFrames += 1;
    for (const s of this.sparks) s.life -= 1;
    this.sparks = this.sparks.filter((s) => s.life > 0);

    if (this.phase === PHASE_INTRO) {
      if (this.phaseFrames >= 100) {
        this.phase = PHASE_FIGHT;
        this.phaseFrames = 0;
      }
      return;
    }
    if (this.phase === PHASE_ROUND_END) {
      if (this.phaseFrames >= 150) this.nextRound();
      return;
    }
    if (this.phase === PHASE_MATCH_END) return;

    // Fight phase.
    this.timerFrames -= 1;
    if (this.timerFrames <= 0) {
      this.endRoundOnTime();
      return;
    }
    this.a.step(inputA, this.b);
    this.b.step(inputB, this.a);
    this.resolveAttack(this.a, this.b);
    this.resolveAttack(this.b, this.a);
    this.stepProjectiles();
  }
}
