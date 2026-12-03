import { band, nextMove, watchAt, type DreadBand } from '../chapter/select';
import type { ChapterEvent, EndingId, Phase, Step, Watch } from '../chapter/types';

/** Every sound the game can make. All are synthesized in synth.ts (R8.1). */
export type Cue =
  | 'message'
  | 'send'
  | 'flag'
  | 'transfer'
  | 'refused'
  | 'watched'
  | 'timedOut'
  | 'tick'
  | 'static'
  | 'endHarvest'
  | 'endHangup'
  | 'endCaught';

const END_CUE: Readonly<Record<EndingId, Cue>> = {
  harvest: 'endHarvest',
  hangup: 'endHangup',
  caught: 'endCaught',
};

/** The cue for one engine event, or null when the player should hear nothing. */
export function cueFor(event: ChapterEvent): Cue | null {
  switch (event.type) {
    case 'began':
    case 'rejected':
      return null;
    case 'stepStarted':
      return 'message';
    case 'sent':
      return 'send';
    case 'timedOut':
      return 'timedOut';
    case 'watched':
      return 'watched';
    case 'flag':
      return 'flag';
    case 'transfer':
      return 'transfer';
    case 'refused':
      return 'refused';
    case 'ended':
      return END_CUE[event.ending];
  }
}

export function cuesFor(events: readonly ChapterEvent[]): Cue[] {
  const out: Cue[] = [];
  for (const event of events) {
    const cue = cueFor(event);
    if (cue) out.push(cue);
  }
  return out;
}

export interface Ambience {
  /** Fluorescent hum loudness, 0 to 1. */
  readonly hum: number;
  /** Air-vent and forty-keyboards noise, 0 to 1. */
  readonly noise: number;
  /** Slow detune depth in cents: the hum drifts out of tune as suspicion rises. */
  readonly wobble: number;
  /** Heartbeat period in milliseconds, or null for none. */
  readonly heartbeatMs: number | null;
}

export const SILENT: Ambience = { hum: 0, noise: 0, wobble: 0, heartbeatMs: null };

const WOBBLE: Readonly<Record<DreadBand, number>> = { calm: 0, uneasy: 6, dread: 14, panic: 28 };
const HEARTBEAT: Readonly<Record<DreadBand, number | null>> = { calm: null, uneasy: null, dread: 1050, panic: 720 };

/** R8.1: the room ambience tightens as the supervisor's suspicion rises. Silent outside play. */
export function ambienceFor(suspicion: number, phase: Phase): Ambience {
  if (phase !== 'play') return SILENT;
  const level = Math.min(100, Math.max(0, suspicion)) / 100;
  const mood = band(suspicion);
  return {
    hum: 0.3 + 0.7 * level,
    noise: 0.15 + 0.85 * level,
    wobble: WOBBLE[mood],
    heartbeatMs: HEARTBEAT[mood],
  };
}

const CLOSENESS: Readonly<Record<Watch, number>> = { far: 0, near: 1, behind: 2 };

/** Footsteps start this long before he arrives somewhere closer to you. */
export const FOOTSTEP_LEAD_MS = 2500;

/**
 * R4.1: how loud his footsteps are at a moment of a step, 0 to 1, or null when he is not coming
 * closer. They grow louder as he gets near, and louder still when he is heading for your chair.
 */
export function footstepLevel(step: Step, elapsedMs: number): number | null {
  const move = nextMove(step, elapsedMs);
  if (!move || CLOSENESS[move.to] <= CLOSENESS[watchAt(step, elapsedMs)]) return null;
  const left = move.at - elapsedMs;
  if (left > FOOTSTEP_LEAD_MS) return null;
  const base = move.to === 'behind' ? 0.45 : 0.2;
  return Math.min(1, base + 0.5 * (1 - left / FOOTSTEP_LEAD_MS));
}
