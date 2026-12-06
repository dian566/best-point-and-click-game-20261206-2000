// A tiny seeded random generator (mulberry32), so dust motes and the moon's stars
// sit in the same place every load and every screenshot of the same seed agrees.
/** @returns a function that yields a deterministic pseudo-random number in [0, 1). */
export function createRandom(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
