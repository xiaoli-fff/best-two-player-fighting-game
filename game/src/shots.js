// The screenshot scenes behind ?shot=title|fight|clash|ko. Each one plays the
// real rules forward from a fresh match for a fixed number of steps, steered by
// the autopilot, so the frame is what a real bout looks like and the same seed
// always gives the same frame.

import { blankInput } from './input.js';
import { autopilot } from './ai.js';
import { Match, PHASE_FIGHT, PHASE_MATCH_END, PHASE_ROUND_END } from './match.js';
import { mulberry32 } from './random.js';

const STEP = 1 / 60;

/** Step the match with both fighters on autopilot until `stop` says so. */
function runAutopilot(match, maxSeconds, stop) {
  const rngA = mulberry32(0xA11CE);
  const rngB = mulberry32(0xB00B5);
  for (let i = 0; i < maxSeconds / STEP; i += 1) {
    const inputA = autopilot(match.a, match.b, rngA, 0.75);
    const inputB = autopilot(match.b, match.a, rngB, 0.75);
    match.step(inputA, inputB);
    if (stop && stop(match)) break;
  }
}

/**
 * Set up the named scene and return { match, screen, time } for the renderer:
 * 'title' is the title screen, 'fight' freezes on a landing hit, 'clash' on a
 * blocked exchange in the bamboo grove, 'ko' on the match-end banner.
 */
export function stageShot(name, seed) {
  if (name === 'title') {
    const match = new Match(0, 1, 0, seed);
    return { match, screen: 'title', time: 2.0 };
  }
  if (name === 'clash') {
    const match = new Match(2, 3, 2, seed);
    runAutopilot(match, 20, (m) => m.events.some((e) => e.type === 'blocked') && m.phase === PHASE_FIGHT);
    // Let the block spark bloom to mid-size before freezing the frame.
    for (let i = 0; i < 5; i += 1) match.step(blankInput(), blankInput());
    return { match, screen: 'fight', time: 5.0 };
  }
  if (name === 'ko') {
    const match = new Match(3, 0, 4, seed);
    const rngA = mulberry32(0xA11CE);
    // Player 2 never fights back: the bout ends in a real KO, then the banner.
    for (let i = 0; i < 300 / STEP; i += 1) {
      match.step(autopilot(match.a, match.b, rngA, 0.9), blankInput());
      if (match.phase === PHASE_MATCH_END) break;
    }
    for (let i = 0; i < 0.6 / STEP; i += 1) match.step(blankInput(), blankInput());
    return { match, screen: 'fight', time: 6.0 };
  }
  // 'fight' (and any other name): freeze the frame a clean hit lands — the
  // defender reeling in 'hit' state, still on their feet, spark showing.
  const match = new Match(0, 1, 0, seed);
  runAutopilot(match, 25, (m) => m.phase === PHASE_FIGHT
    && m.sparks.some((s) => s.kind === 'hit')
    && (m.a.state === 'hit' || m.b.state === 'hit'));
  // Let the hit spark bloom to mid-size before freezing the frame.
  for (let i = 0; i < 5; i += 1) match.step(blankInput(), blankInput());
  return { match, screen: 'fight', time: 4.0 };
}
