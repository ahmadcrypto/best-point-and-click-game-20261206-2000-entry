// A small seeded random number generator (mulberry32): the same seed gives the same island,
// which is what makes the screenshot scenes repeatable. Written here so the game owns its own
// randomness instead of leaning on Math.random, whose sequence no seed can fix.

export function createRandom(seed) {
  let state = seed | 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** A value in [min, max) from a random function, for scattering sand grains and shells. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** Pick one entry of `list` at random. */
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

/** Shuffle a copy of `list` in place order, using the seeded random function. */
export function shuffled(random, list) {
  const copy = list.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const temp = copy[index];
    copy[index] = copy[other];
    copy[other] = temp;
  }
  return copy;
}
