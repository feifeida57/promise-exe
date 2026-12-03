import type { Watch } from './types';

/** Every number the chapter's rules use. Content supplies the per-choice changes. */
export const RULES = {
  /** The supervisor starts a little wary of the new typist. */
  startSuspicion: 10,
  /** At this suspicion you are caught. */
  caughtAt: 100,
  /** From this doubt Mark stops at the next transfer. */
  stopDoubt: 60,
  /** Time to answer each step. */
  answerMs: 12000,
  /** Extra suspicion when the clock runs out and the supervisor sends the script line for you. */
  timeoutSuspicion: 8,
  /** A hint or warning costs more the closer he is. Calming changes are not scaled. */
  watchFactor: { far: 0.5, near: 1, behind: 2 } satisfies Record<Watch, number>,
  /** What the compound wants from Mark, in dollars. */
  quota: 150000,
} as const;
