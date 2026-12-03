import { SILENT, type Ambience, type Cue } from './cues';

/**
 * Every sound in PROMISE.EXE, built from oscillators and filtered noise (R8.1).
 * No audio files. Browser-only: nothing here runs in tests.
 */
export interface SoundEngine {
  /** Create or resume the AudioContext. Call from a click handler (browser autoplay rules, R8.2). */
  unlock(): void;
  setEnabled(on: boolean): void;
  setAmbience(ambience: Ambience): void;
  play(cue: Cue): void;
  /** One footstep in the aisle, 0 (far) to 1 (right behind you). */
  footstep(level: number): void;
  dispose(): void;
}

interface Graph {
  readonly ctx: AudioContext;
  /** Master gain: 0 while sound is off. */
  readonly out: GainNode;
  readonly noise: AudioBuffer;
  readonly hum: GainNode;
  readonly air: GainNode;
  readonly wobble: GainNode;
}

const MASTER = 0.7;
const HUM_MAX = 0.045;
const AIR_MAX = 0.03;
const FLOOR = 0.0001;

interface ToneOptions {
  readonly type?: OscillatorType;
  readonly gain?: number;
  readonly attack?: number;
  readonly delay?: number;
  /** End frequency for a pitch slide. */
  readonly to?: number;
  readonly detune?: number;
}

interface NoiseOptions {
  readonly filter?: BiquadFilterType;
  readonly freq?: number;
  readonly q?: number;
  readonly gain?: number;
  readonly attack?: number;
  readonly delay?: number;
}

function envelope(param: AudioParam, start: number, end: number, peak: number, attack: number): void {
  param.setValueAtTime(FLOOR, start);
  param.exponentialRampToValueAtTime(Math.max(FLOOR, peak), Math.min(end - 0.001, start + attack));
  param.exponentialRampToValueAtTime(FLOOR, end);
}

function tone(g: Graph, freq: number, duration: number, o: ToneOptions = {}): void {
  const start = g.ctx.currentTime + (o.delay ?? 0);
  const end = start + duration;
  const osc = g.ctx.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, start);
  if (o.to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), end);
  if (o.detune !== undefined) osc.detune.setValueAtTime(o.detune, start);
  const amp = g.ctx.createGain();
  envelope(amp.gain, start, end, o.gain ?? 0.15, o.attack ?? 0.005);
  osc.connect(amp);
  amp.connect(g.out);
  osc.start(start);
  osc.stop(end + 0.05);
}

function hiss(g: Graph, duration: number, o: NoiseOptions = {}): void {
  const start = g.ctx.currentTime + (o.delay ?? 0);
  const end = start + duration;
  const src = g.ctx.createBufferSource();
  src.buffer = g.noise;
  const filter = g.ctx.createBiquadFilter();
  filter.type = o.filter ?? 'bandpass';
  filter.frequency.setValueAtTime(o.freq ?? 1000, start);
  filter.Q.setValueAtTime(o.q ?? 1, start);
  const amp = g.ctx.createGain();
  envelope(amp.gain, start, end, o.gain ?? 0.15, o.attack ?? 0.004);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(g.out);
  src.start(start, Math.random() * Math.max(0, g.noise.duration - duration - 0.1));
  src.stop(end + 0.05);
}

function chord(
  g: Graph,
  freqs: readonly number[],
  duration: number,
  o: { gain: number; attack: number; slide?: number; stagger?: number; delay?: number },
): void {
  freqs.forEach((freq, i) =>
    tone(g, freq, duration, {
      type: 'triangle',
      gain: o.gain,
      attack: o.attack,
      delay: (o.delay ?? 0) + i * (o.stagger ?? 0),
      to: o.slide === undefined ? undefined : freq * o.slide,
    }),
  );
}

function heartbeat(g: Graph): void {
  tone(g, 62, 0.13, { to: 40, gain: 0.38 });
  tone(g, 56, 0.15, { to: 36, gain: 0.3, delay: 0.19 });
}

function boom(g: Graph): void {
  tone(g, 55, 2.2, { to: 34, gain: 0.45 });
  hiss(g, 0.45, { filter: 'lowpass', freq: 220, gain: 0.5 });
}

/** A short run of keyboard clicks: Ava's line going out. */
function typing(g: Graph, keys: number): void {
  for (let i = 0; i < keys; i++) {
    const delay = i * 0.055 + (i % 3) * 0.012;
    hiss(g, 0.018, { filter: 'highpass', freq: 3200 + (i % 4) * 300, gain: 0.09, delay });
  }
}

function footstep(g: Graph, level: number): void {
  const loud = Math.min(1, Math.max(0, level));
  // A heel on concrete: a low thump and a gritty scuff. Closer means louder and brighter.
  tone(g, 90, 0.12, { to: 50, gain: 0.08 + 0.32 * loud });
  hiss(g, 0.09, { filter: 'lowpass', freq: 500 + 900 * loud, gain: 0.05 + 0.25 * loud, delay: 0.01 });
}

function playCue(g: Graph, cue: Cue): void {
  switch (cue) {
    case 'message':
      tone(g, 987.77, 0.18, { gain: 0.06 });
      tone(g, 1318.5, 0.24, { gain: 0.05, delay: 0.09 });
      return;
    case 'send':
      typing(g, 9);
      hiss(g, 0.18, { freq: 2400, q: 0.8, gain: 0.05, delay: 0.55, attack: 0.08 });
      return;
    case 'flag':
      [523.25, 659.25].forEach((freq, i) => tone(g, freq, 0.3, { type: 'triangle', gain: 0.06, delay: i * 0.09 }));
      return;
    case 'transfer':
      // A cheerful "payment received" chime, the second note flat.
      tone(g, 783.99, 0.5, { type: 'triangle', gain: 0.09 });
      tone(g, 1174.66, 0.75, { type: 'triangle', gain: 0.07, delay: 0.13, detune: -45 });
      return;
    case 'refused':
      chord(g, [261.63, 329.63, 392], 1.6, { gain: 0.04, attack: 0.2 });
      return;
    case 'watched':
      boom(g);
      return;
    case 'timedOut':
      tone(g, 98, 0.45, { type: 'sawtooth', gain: 0.06 });
      tone(g, 103.8, 0.45, { type: 'sawtooth', gain: 0.06 });
      return;
    case 'tick':
      tone(g, 1900, 0.04, { type: 'square', gain: 0.05 });
      return;
    case 'static':
      hiss(g, 1.2, { filter: 'highpass', freq: 1800, gain: 0.12, attack: 0.02 });
      tone(g, 15700, 1.1, { gain: 0.01 });
      return;
    case 'endHarvest':
      chord(g, [196, 233.08, 277.18], 3.2, { gain: 0.05, attack: 0.35, slide: 0.9 });
      return;
    case 'endHangup':
      chord(g, [261.63, 329.63, 392, 493.88], 3.2, { gain: 0.035, attack: 0.3, stagger: 0.12 });
      return;
    case 'endCaught':
      // The screen switching off, then the room.
      hiss(g, 0.12, { filter: 'highpass', freq: 1200, gain: 0.3 });
      boom(g);
      tone(g, 1250, 0.7, { type: 'sawtooth', to: 180, gain: 0.04, delay: 0.1 });
      return;
  }
}

function makeNoise(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 3), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function buildGraph(): Graph | null {
  if (typeof AudioContext === 'undefined') return null;
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.ratio.value = 8;
  out.connect(limiter);
  limiter.connect(ctx.destination);
  const noise = makeNoise(ctx);

  // Fluorescent hum: mains and its second harmonic through a low-pass.
  const hum = ctx.createGain();
  hum.gain.value = 0;
  const humFilter = ctx.createBiquadFilter();
  humFilter.type = 'lowpass';
  humFilter.frequency.value = 380;
  const mains = ctx.createOscillator();
  mains.type = 'sawtooth';
  mains.frequency.value = 50;
  const harmonic = ctx.createOscillator();
  harmonic.frequency.value = 100.4;
  // A slow LFO on detune: the hum drifts out of tune as suspicion rises.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.21;
  const wobble = ctx.createGain();
  wobble.gain.value = 0;
  lfo.connect(wobble);
  wobble.connect(mains.detune);
  wobble.connect(harmonic.detune);
  mains.connect(humFilter);
  harmonic.connect(humFilter);
  humFilter.connect(hum);
  hum.connect(out);

  // Air vents and forty keyboards: looped noise through a soft band-pass.
  const air = ctx.createGain();
  air.gain.value = 0;
  const vent = ctx.createBufferSource();
  vent.buffer = noise;
  vent.loop = true;
  const ventFilter = ctx.createBiquadFilter();
  ventFilter.type = 'bandpass';
  ventFilter.frequency.value = 520;
  ventFilter.Q.value = 0.5;
  vent.connect(ventFilter);
  ventFilter.connect(air);
  air.connect(out);

  mains.start();
  harmonic.start();
  lfo.start();
  vent.start();
  return { ctx, out, noise, hum, air, wobble };
}

export function createSound(): SoundEngine {
  let graph: Graph | null = null;
  let enabled = false;
  let ambience: Ambience = SILENT;
  let beat: ReturnType<typeof setInterval> | null = null;
  let beatMs: number | null = null;

  const live = (): Graph | null => (graph && enabled && graph.ctx.state === 'running' ? graph : null);

  const applyMaster = (): void => {
    if (!graph) return;
    const now = graph.ctx.currentTime;
    graph.out.gain.cancelScheduledValues(now);
    graph.out.gain.setTargetAtTime(enabled ? MASTER : 0, now, 0.05);
  };

  const applyAmbience = (): void => {
    if (graph) {
      const now = graph.ctx.currentTime;
      graph.hum.gain.setTargetAtTime(ambience.hum * HUM_MAX, now, 0.8);
      graph.air.gain.setTargetAtTime(ambience.noise * AIR_MAX, now, 0.8);
      graph.wobble.gain.setTargetAtTime(ambience.wobble, now, 1.2);
    }
    const wanted = graph && enabled ? ambience.heartbeatMs : null;
    if (wanted === beatMs) return;
    if (beat !== null) clearInterval(beat);
    beat = null;
    beatMs = wanted;
    if (wanted !== null) {
      beat = setInterval(() => {
        const g = live();
        if (g) heartbeat(g);
      }, wanted);
    }
  };

  return {
    unlock() {
      if (!graph) graph = buildGraph();
      if (graph && graph.ctx.state === 'suspended') graph.ctx.resume().catch(() => undefined);
      applyMaster();
      applyAmbience();
    },
    setEnabled(on) {
      enabled = on;
      applyMaster();
      applyAmbience();
    },
    setAmbience(next) {
      ambience = next;
      applyAmbience();
    },
    play(cue) {
      const g = live();
      if (g) playCue(g, cue);
    },
    footstep(level) {
      const g = live();
      if (g) footstep(g, level);
    },
    dispose() {
      if (beat !== null) clearInterval(beat);
      beat = null;
      beatMs = null;
      if (graph) graph.ctx.close().catch(() => undefined);
      graph = null;
    },
  };
}
