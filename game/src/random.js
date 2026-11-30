// Seeded arithmetic, and nothing else. No call in the game touches Math.random, so one seed always
// grows the same spire, paints the same sparks and renders the same screenshot.

// mulberry32: a small, fast stream that walks the same sequence for the same seed.
export function createRandom(seed) {
  let state = seed >>> 0;

  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;

    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// A stateless hash of a coordinate, for places with no stream to thread through.
export function hash3(x, y, z = 0) {
  let mixed = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(z | 0, 0x9e3779b1);
  mixed >>>= 0;
  mixed = Math.imul(mixed ^ (mixed >>> 15), 0x85ebca6b) >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35) >>> 0;

  return (mixed ^ (mixed >>> 16)) >>> 0;
}

// A hash read as a fraction from 0 up to (not including) 1.
export function unit(x, y, z = 0) {
  return hash3(x, y, z) / 4294967296;
}

// One whole number from low through high, both ends included.
export function span(random, low, high) {
  return low + Math.floor(random() * (high - low + 1));
}

// One entry of a list, drawn from the stream handed in.
export function pick(list, random) {
  return list[Math.floor(random() * list.length) % list.length];
}

// Keep a value between two ends.
export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}
