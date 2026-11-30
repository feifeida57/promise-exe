import { dreadBand, type DreadBand } from '../engine/select';
import type { Ending, GameEvent, Phase, Story, Voice } from '../engine/types';

/** Every sound the game can make. All are synthesized in synth.ts (R10.1). */
export type Cue =
  | 'open'
  | 'clip'
  | 'unlock'
  | 'denied'
  | 'stamp'
  | 'wrong'
  | 'breathe'
  | 'message'
  | 'ghost'
  | 'boss'
  | 'system'
  | 'meeting'
  | 'panic'
  | 'counter'
  | 'wrongCard'
  | 'silence'
  | 'offer'
  | 'endBad'
  | 'endNeutral'
  | 'endGood'
  | 'endTrue';

const VOICE_CUE: Readonly<Record<Voice, Cue>> = {
  boss: 'boss',
  copy: 'ghost',
  system: 'system',
  person: 'message',
  you: 'message',
};

const TONE_CUE: Readonly<Record<Ending['tone'], Cue>> = {
  bad: 'endBad',
  neutral: 'endNeutral',
  good: 'endGood',
  true: 'endTrue',
};

/** R10.2: the cue for one engine event, or null when the player should hear nothing. */
export function cueFor(story: Story, event: GameEvent): Cue | null {
  switch (event.type) {
    case 'opened':
      return 'open';
    case 'clipped':
      return 'clip';
    case 'unlocked':
      return 'unlock';
    case 'wrongPassword':
      return 'denied';
    case 'stamped':
      return 'stamp';
    case 'wrongPin':
      return 'wrong';
    case 'rejected':
      return null;
    case 'breathed':
      return 'breathe';
    case 'story':
      return VOICE_CUE[event.item.voice];
    case 'meetingStarted':
      return event.reason === 'dread' ? 'panic' : 'meeting';
    case 'countered':
      return 'counter';
    case 'wrongCard':
      return 'wrongCard';
    case 'silence':
      return 'silence';
    case 'finalOffer':
      return 'offer';
    case 'ended': {
      const ending = story.endings.find((e) => e.id === event.ending);
      return ending ? TONE_CUE[ending.tone] : null;
    }
  }
}

export function cuesFor(story: Story, events: readonly GameEvent[]): Cue[] {
  const out: Cue[] = [];
  for (const event of events) {
    const cue = cueFor(story, event);
    if (cue) out.push(cue);
  }
  return out;
}

export interface Ambience {
  /** Fluorescent hum loudness, 0 to 1. */
  readonly hum: number;
  /** Air-vent noise loudness, 0 to 1. */
  readonly noise: number;
  /** Slow detune depth in cents: the hum drifts out of tune as dread rises. */
  readonly wobble: number;
  /** Heartbeat period in milliseconds, or null for none. */
  readonly heartbeatMs: number | null;
}

export const SILENT: Ambience = { hum: 0, noise: 0, wobble: 0, heartbeatMs: null };

const WOBBLE: Readonly<Record<DreadBand, number>> = { calm: 0, uneasy: 6, dread: 14, panic: 28 };
const HEARTBEAT: Readonly<Record<DreadBand, number | null>> = { calm: null, uneasy: null, dread: 1050, panic: 720 };

/** R10.3: the office sound for a dread level. */
export function ambienceFor(dread: number, phase: Phase): Ambience {
  if (phase === 'ending') return SILENT;
  const level = Math.min(100, Math.max(0, dread)) / 100;
  const band = dreadBand(dread);
  return {
    hum: 0.3 + 0.7 * level,
    noise: 0.15 + 0.85 * level,
    wobble: WOBBLE[band],
    heartbeatMs: HEARTBEAT[band],
  };
}
