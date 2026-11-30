import { RULES } from './rules';
import type { ClauseProof, FinalChoice, GameState, PromiseDef, Stamp, Story } from './types';

export type DreadBand = 'calm' | 'uneasy' | 'dread' | 'panic';

/** R4.5: four visual bands. */
export function dreadBand(dread: number): DreadBand {
  if (dread >= RULES.panicDread) return 'panic';
  if (dread >= 60) return 'dread';
  if (dread >= 30) return 'uneasy';
  return 'calm';
}

/** Minute 0 is 11:00 PM, minute 60 is 12:00 AM. */
export function clockText(minute: number): string {
  const total = 23 * 60 + minute;
  const hour24 = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${hour24 >= 12 ? 'PM' : 'AM'}`;
}

export function leverage(state: GameState): number {
  return state.countered.length;
}

/** R6.2: which final choices are open. */
export function canChoose(story: Story, state: GameState, choice: FinalChoice): boolean {
  switch (choice) {
    case 'sign':
    case 'walk':
      return true;
    case 'writing':
      return leverage(state) >= story.final.writingLeverage;
    case 'finePrint':
      return (
        leverage(state) >= story.final.finePrintLeverage &&
        story.final.finePrintClauses.every((id) => state.stamps[id] !== undefined)
      );
  }
}

export interface Card {
  readonly clauseId: string;
  readonly promise: PromiseDef;
  readonly stamp: Stamp;
  readonly text: string;
}

export function proofFor(story: Story, clauseId: string, evidenceId: string): ClauseProof | undefined {
  for (const promise of story.promises) {
    const clause = promise.clauses.find((c) => c.id === clauseId);
    if (clause) return clause.proofs.find((p) => p.evidence === evidenceId);
  }
  return undefined;
}

/** Cards the player owns, in ledger order. */
export function cards(story: Story, state: GameState): Card[] {
  const out: Card[] = [];
  for (const promise of story.promises) {
    for (const clause of promise.clauses) {
      const evidenceId = state.stamps[clause.id];
      if (evidenceId === undefined) continue;
      const proof = clause.proofs.find((p) => p.evidence === evidenceId);
      if (proof) out.push({ clauseId: clause.id, promise, stamp: proof.stamp, text: proof.card });
    }
  }
  return out;
}

export function clauseCount(story: Story): number {
  return story.promises.reduce((sum, p) => sum + p.clauses.length, 0);
}
