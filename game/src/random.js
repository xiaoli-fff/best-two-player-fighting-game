// Seeded random numbers, so a screenshot scene replays the same frame every time.
// mulberry32: small, fast, and deterministic across runs and machines.

/** A seeded RNG returning floats in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from `list` with the seeded RNG. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** A float in [min, max) from the seeded RNG. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}
