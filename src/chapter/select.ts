import { RULES } from './rules';
import type { Chapter, ChapterState, Step, Watch } from './types';

export type DreadBand = 'calm' | 'uneasy' | 'dread' | 'panic';

/** The room's mood follows the supervisor's suspicion. */
export function band(suspicion: number): DreadBand {
  if (suspicion >= 85) return 'panic';
  if (suspicion >= 60) return 'dread';
  if (suspicion >= 30) return 'uneasy';
  return 'calm';
}

/** Where the supervisor is at a moment of a step. Outside the clock he stays where he last was. */
export function watchAt(step: Step, elapsedMs: number): Watch {
  let where: Watch = step.patrol[0]?.[1] ?? 'far';
  for (const [start, place] of step.patrol) {
    if (elapsedMs >= start) where = place;
  }
  return where;
}

/** The next change of position after a moment, for the UI's footsteps and cut-ins. */
export function nextMove(step: Step, elapsedMs: number): { readonly at: number; readonly to: Watch } | null {
  for (const [start, place] of step.patrol) {
    if (start > elapsedMs) return { at: start, to: place };
  }
  return null;
}

export function currentStep(chapter: Chapter, state: ChapterState): Step | undefined {
  return state.phase === 'play' ? chapter.steps[state.step] : undefined;
}

/** How a choice would move suspicion right now. */
export function suspicionChange(raw: number, watch: Watch): number {
  return raw > 0 ? Math.round(raw * RULES.watchFactor[watch]) : raw;
}

export const clamp = (value: number): number => Math.max(0, Math.min(100, value));
