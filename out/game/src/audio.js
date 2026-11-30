// No audio files ship with the game: every sound is an oscillator or a burst of noise built on the spot.
// The context opens on the first real key or click, and staged takes keep it quiet.

let context = null;
let muted = false;

export function openAudio() {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;

  if (context === null) context = new Ctor();
  if (context.state === 'suspended') context.resume();
}

export function quietAudio(on) {
  muted = on;
}

function audible() {
  return context !== null && !muted;
}

// One fading oscillator, free to slide from its starting pitch.
function tone(freq, length, shape = 'sine', level = 0.05, glide = 0) {
  if (!audible()) return;

  const now = context.currentTime;
  const osc = context.createOscillator();
  const amp = context.createGain();

  osc.type = shape;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.linearRampToValueAtTime(Math.max(40, freq + glide), now + length);

  amp.gain.setValueAtTime(level, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + length);

  osc.connect(amp).connect(context.destination);
  osc.start(now);
  osc.stop(now + length + 0.02);
}

// A short buffer of noise that fades over its own length.
function noise(length, level = 0.05) {
  if (!audible()) return;

  const size = Math.floor(context.sampleRate * length);
  const buffer = context.createBuffer(1, size, context.sampleRate);
  const samples = buffer.getChannelData(0);

  for (let index = 0; index < size; index++) {
    samples[index] = (Math.random() * 2 - 1) * (1 - index / size);
  }

  const source = context.createBufferSource();
  const amp = context.createGain();

  amp.gain.value = level;
  source.buffer = buffer;
  source.connect(amp).connect(context.destination);
  source.start();
}

function melody(notes, length, shape, level, gap) {
  notes.forEach((freq, index) => {
    setTimeout(() => tone(freq, length, shape, level), index * gap);
  });
}

export const sound = {
  bind: () => tone(480, 0.07, 'triangle', 0.04, 110),
  read: () => tone(640, 0.06, 'triangle', 0.03, 70),
  refuse: () => tone(150, 0.1, 'square', 0.03, -40),
  carry: () => tone(300, 0.07, 'triangle', 0.04, 90),
  spell: () => {
    tone(300, 0.16, 'sawtooth', 0.045, 520);
    tone(660, 0.2, 'sine', 0.035, 240);
  },
  fizzle: () => tone(210, 0.09, 'sine', 0.03, -60),
  oneicle: () => {
    tone(900, 0.08, 'sine');
    tone(1360, 0.16, 'sine');
  },
  home: () => melody([523, 784, 1046], 0.16, 'sine', 0.05, 80),
  bite: () => noise(0.3, 0.06),
  fall: () => tone(220, 0.4, 'sawtooth', 0.05, -180),
  gate: () => tone(680, 0.18, 'triangle', 0.045, -320),
  leap: () => noise(0.1, 0.045),
  win: () => melody([523, 659, 784, 1046], 0.3, 'triangle', 0.05, 130),
};
