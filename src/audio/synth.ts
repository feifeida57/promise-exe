import { SILENT, type Ambience, type Cue } from './cues';

/**
 * Every sound in PROMISE.EXE, built from oscillators and filtered noise (R10.1).
 * No audio files. Browser-only: nothing here runs in tests.
 */
export interface SoundEngine {
  /** Create or resume the AudioContext. Call from a click handler (browser autoplay rules, R10.4). */
  unlock(): void;
  setEnabled(on: boolean): void;
  setAmbience(ambience: Ambience): void;
  play(cue: Cue): void;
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

function playCue(g: Graph, cue: Cue): void {
  switch (cue) {
    case 'open':
      hiss(g, 0.035, { filter: 'highpass', freq: 2600, gain: 0.07 });
      return;
    case 'clip':
      hiss(g, 0.07, { freq: 3400, q: 2.5, gain: 0.16 });
      tone(g, 1500, 0.07, { type: 'triangle', to: 900, gain: 0.05 });
      return;
    case 'unlock':
      [523.25, 659.25, 783.99].forEach((freq, i) => tone(g, freq, 0.3, { type: 'triangle', gain: 0.07, delay: i * 0.08 }));
      return;
    case 'denied':
      tone(g, 180, 0.2, { type: 'square', gain: 0.045 });
      tone(g, 170, 0.2, { type: 'square', gain: 0.045, delay: 0.03 });
      return;
    case 'stamp':
      tone(g, 120, 0.24, { to: 45, gain: 0.4 });
      hiss(g, 0.09, { filter: 'lowpass', freq: 900, gain: 0.3 });
      return;
    case 'wrong':
      // Two saws a quarter tone apart: they beat against each other.
      tone(g, 98, 0.4, { type: 'sawtooth', gain: 0.06 });
      tone(g, 103.8, 0.4, { type: 'sawtooth', gain: 0.06 });
      return;
    case 'breathe':
      hiss(g, 2.4, { filter: 'lowpass', freq: 650, gain: 0.14, attack: 1.1 });
      return;
    case 'message':
      tone(g, 987.77, 0.18, { gain: 0.06 });
      tone(g, 1318.5, 0.24, { gain: 0.05, delay: 0.09 });
      return;
    case 'ghost':
      // A chat ping that arrives too slowly and slightly out of tune.
      tone(g, 880, 1.5, { gain: 0.05, attack: 0.45, detune: -35 });
      tone(g, 1318.5, 1.5, { gain: 0.03, attack: 0.55, detune: 28 });
      tone(g, 440, 1.7, { type: 'triangle', gain: 0.03, attack: 0.6 });
      return;
    case 'boss':
      // A cheerful corporate chime with the second note flat.
      tone(g, 783.99, 0.5, { type: 'triangle', gain: 0.09 });
      tone(g, 1174.66, 0.75, { type: 'triangle', gain: 0.07, delay: 0.13, detune: -45 });
      return;
    case 'system':
      // Lights dimming: a falling buzz, then a relay clunk.
      tone(g, 240, 1.2, { type: 'sawtooth', to: 60, gain: 0.035 });
      hiss(g, 0.16, { filter: 'lowpass', freq: 320, gain: 0.35, delay: 1.1 });
      return;
    case 'meeting':
      boom(g);
      return;
    case 'panic':
      boom(g);
      tone(g, 1250, 0.7, { type: 'sawtooth', to: 180, gain: 0.04 });
      return;
    case 'counter':
      for (let i = 0; i < 6; i++) tone(g, 320 + i * 170, 0.045, { type: 'square', gain: 0.04, delay: i * 0.045 });
      hiss(g, 0.25, { filter: 'highpass', freq: 4200, gain: 0.06 });
      return;
    case 'wrongCard':
      tone(g, 65.4, 0.7, { type: 'sawtooth', gain: 0.07 });
      tone(g, 69.3, 0.7, { type: 'sawtooth', gain: 0.07 });
      heartbeat(g);
      return;
    case 'silence':
      tone(g, 220, 0.9, { to: 175, gain: 0.04, attack: 0.25 });
      return;
    case 'offer':
      hiss(g, 0.55, { freq: 1500, q: 0.7, gain: 0.1, attack: 0.18 });
      return;
    case 'endBad':
      chord(g, [196, 233.08, 277.18], 3.2, { gain: 0.05, attack: 0.35, slide: 0.9 });
      return;
    case 'endNeutral':
      chord(g, [220, 261.63, 329.63], 2.6, { gain: 0.045, attack: 0.3 });
      return;
    case 'endGood':
      chord(g, [261.63, 329.63, 392], 2.6, { gain: 0.045, attack: 0.25 });
      return;
    case 'endTrue':
      // The light switch, then a warm chord.
      hiss(g, 0.12, { filter: 'highpass', freq: 1200, gain: 0.3 });
      chord(g, [261.63, 329.63, 392, 493.88, 587.33], 3.6, { gain: 0.035, attack: 0.3, stagger: 0.12, delay: 0.25 });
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

  // Fluorescent hum: 60 Hz mains and its second harmonic through a low-pass.
  const hum = ctx.createGain();
  hum.gain.value = 0;
  const humFilter = ctx.createBiquadFilter();
  humFilter.type = 'lowpass';
  humFilter.frequency.value = 380;
  const mains = ctx.createOscillator();
  mains.type = 'sawtooth';
  mains.frequency.value = 60;
  const harmonic = ctx.createOscillator();
  harmonic.frequency.value = 120.4;
  // A slow LFO on detune: the hum drifts out of tune as dread rises.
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

  // Air vents: looped noise through a soft band-pass.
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
        if (graph) heartbeat(graph);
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
      if (graph && enabled && graph.ctx.state === 'running') playCue(graph, cue);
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
