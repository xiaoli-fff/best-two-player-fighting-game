// The autopilot: steers a fighter through a real match — approach, strike in
// range, block an incoming attack, retreat when hurt. Screenshot scenes and the
// CPU opponent both drive through this, so every frame is a real game frame.

import { blankInput } from './input.js';
import { MOVE_ORDER } from './config.js';

/** Decide one frame of input for `me` against `foe`, using the seeded RNG. */
export function autopilot(me, foe, rng, aggression) {
  const input = blankInput();
  if (me.busy || me.state === 'ko' || me.state === 'win') return input;
  const dist = Math.abs(foe.x - me.x);
  const toward = foe.x > me.x ? 'right' : 'left';
  const away = toward === 'right' ? 'left' : 'right';

  // Block a telegraphed attack when it is about to land.
  if (foe.state === 'attack' && foe.move && foe.moveFrame >= foe.moves[foe.move].startup - 3 && dist < 140) {
    if (rng() < 0.55) {
      input.block = true;
      return input;
    }
  }
  // Hurt and cornered: back off and breathe.
  if (me.hp < 30 && rng() < 0.25) {
    input[away] = true;
    if (rng() < 0.2) input.jump = true;
    return input;
  }
  // Out of range: close the gap, sometimes with a jump-in.
  if (dist > 110) {
    input[toward] = true;
    if (dist > 260 && rng() < 0.03) input.jump = true;
    if (me.meter >= 50 && dist > 320 && rng() < 0.05) input.spirit = true;
    return input;
  }
  // In range: strike, with the move chosen by distance.
  const roll = rng();
  if (roll < aggression) {
    if (dist < 70) {
      input[MOVE_ORDER[Math.floor(rng() * 3)]] = true; // jab, cross, uppercut
      if (rng() < 0.25) input.uppercut = true;
    } else if (dist < 110) {
      input[rng() < 0.6 ? 'kick' : 'sweep'] = true;
    } else {
      input[rng() < 0.5 ? 'kick' : 'sweep'] = true;
    }
    if (me.meter >= 50 && rng() < 0.12) input.spirit = true;
  } else if (roll < aggression + 0.12) {
    input.block = true;
  } else {
    input[away] = true;
  }
  return input;
}
