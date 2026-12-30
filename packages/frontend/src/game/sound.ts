// Every sound is made on the spot with the Web Audio API, so there are no files to load.

let context: AudioContext | undefined;
let output: GainNode;
let noise: AudioBuffer;
let muted = false;

/** Browsers only allow sound after a click or key press, so this first runs on a spin. */
function ready(): AudioContext | undefined {
  if (muted || typeof AudioContext === 'undefined') return undefined;
  if (!context) {
    context = new AudioContext();
    const limiter = context.createDynamicsCompressor();
    output = context.createGain();
    output.gain.value = 0.5;
    output.connect(limiter).connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** A note that starts at once and fades. `slide` is the pitch it ends on. */
function note(ctx: AudioContext, at: number, pitch: number, length: number, volume: number, wave: OscillatorType = 'triangle', slide = pitch) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(pitch, at);
  osc.frequency.exponentialRampToValueAtTime(slide, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(output);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** A click or thud: a short burst of noise around one pitch. */
function knock(ctx: AudioContext, at: number, pitch: number, length: number, volume: number) {
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.value = pitch;
  filter.Q.value = 1.4;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(output);
  source.start(at, Math.random() * 0.3, length + 0.02);
}

/** A small bell, for coins and tickets. */
function chime(ctx: AudioContext, at: number, pitch: number, volume: number) {
  note(ctx, at, pitch, 0.7, volume, 'sine');
  note(ctx, at, pitch * 2.76, 0.35, volume * 0.4, 'sine');
}

const C5 = 523.25;
const MAJOR = [0, 4, 7, 12, 16, 19, 24, 28, 31, 36];
const semitones = (from: number, steps: number) => from * 2 ** (steps / 12);

function play(sound: (ctx: AudioContext, now: number) => void) {
  const ctx = ready();
  if (ctx) sound(ctx, ctx.currentTime + 0.01);
}

let ticking: ReturnType<typeof setInterval> | undefined;

// [starts at, semitones above C5, length]
const FANFARE = [[0, 0, 0.16], [0.15, 0, 0.12], [0.27, 4, 0.16], [0.42, 7, 0.2], [0.63, 4, 0.14], [0.78, 7, 0.16], [0.95, 12, 1]];

export const sound = {
  setMuted(value: boolean) {
    muted = value;
    if (!value) return;
    sound.stopReels();
    void context?.suspend();
  },

  /** The lever ratchet, then ticking until `stopReels`. */
  startReels() {
    play((ctx, now) => {
      for (let i = 0; i < 4; i++) knock(ctx, now + i * 0.035, 900 + i * 260, 0.03, 0.5);
      knock(ctx, now + 0.17, 160, 0.14, 1.2);
    });
    sound.stopReels();
    let beat = 0;
    ticking = setInterval(() => play((ctx, now) => knock(ctx, now, beat++ % 4 ? 2300 : 3000, 0.018, 0.16)), 62);
  },

  stopReels() {
    clearInterval(ticking);
  },

  reelStop(reel: number) {
    play((ctx, now) => {
      knock(ctx, now, 210, 0.13, 1.5);
      note(ctx, now, 150 + reel * 12, 0.12, 0.5, 'sine', 62);
    });
  },

  /** Rising shimmer while the next reel could still complete something. */
  suspense() {
    play((ctx, now) => {
      for (let i = 0; i < 16; i++) note(ctx, now + i * 0.095, semitones(392, i * 0.75 + (i % 2) * 7), 0.14, 0.1);
    });
  },

  /** Tickets and coins ring higher the more there are. */
  special(count: number) {
    play((ctx, now) => chime(ctx, now, semitones(C5, MAJOR[Math.min(count, 7)]), 0.4));
  },

  /** A run up the scale. Bigger wins climb further and end on a chord. */
  win(multiple: number) {
    play((ctx, now) => {
      const steps = multiple >= 20 ? 10 : multiple >= 5 ? 7 : 5;
      for (let i = 0; i < steps; i++) {
        note(ctx, now + i * 0.085, semitones(C5, MAJOR[i]), 0.24, 0.22);
        note(ctx, now + i * 0.085, semitones(C5 / 2, MAJOR[i]), 0.2, 0.08, 'square');
      }
      if (multiple < 5) return;
      for (const step of [12, 16, 19, 24]) note(ctx, now + steps * 0.085, semitones(C5, step), 1.3, 0.13);
    });
  },

  /** Two plain notes: something came back, nothing to cheer about. */
  partial() {
    play((ctx, now) => {
      note(ctx, now, 392, 0.16, 0.16, 'sine');
      note(ctx, now + 0.12, 330, 0.24, 0.14, 'sine');
    });
  },

  /** One coin counted, a little higher each time. */
  count(step: number) {
    play((ctx, now) => chime(ctx, now, semitones(C5, step % 24), 0.2));
  },

  /** A die rattling across the table. */
  dice() {
    play((ctx, now) => {
      for (let i = 0; i < 9; i++) knock(ctx, now + 0.08 * i * (0.7 + i * 0.05), 1500 + ((i * 7) % 5) * 260, 0.035, 0.9 - i * 0.05);
    });
  },

  /** One step along the board. The pitch climbs towards the finish. */
  hop(place: number) {
    play((ctx, now) => {
      knock(ctx, now, 420, 0.05, 0.5);
      note(ctx, now, semitones(330, place), 0.1, 0.12, 'triangle');
    });
  },

  /** Bad news on the board: a slide down. */
  slip() {
    play((ctx, now) => note(ctx, now, 440, 0.55, 0.2, 'triangle', 130));
  },

  fanfare() {
    play((ctx, now) => {
      for (const [at, step, length] of FANFARE) {
        for (const [voice, volume] of [[0, 0.17], [-5, 0.09], [-12, 0.12]]) note(ctx, now + at, semitones(C5, step + voice), length + 0.1, volume, 'sawtooth');
      }
      for (let i = 0; i < 8; i++) chime(ctx, now + 0.95 + i * 0.07, semitones(C5 * 2, MAJOR[i % 5]), 0.08);
    });
  },
};
