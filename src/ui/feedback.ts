import { RULES } from '../engine/rules';
import type { GameEvent, Voice } from '../engine/types';
import type { Locale } from './i18n';

export type Tone = 'info' | 'good' | 'bad' | 'ghost' | 'boss' | 'system';

export interface Toast {
  readonly id: number;
  readonly tone: Tone;
  readonly title?: string;
  readonly text: string;
}

const VOICE_TONE: Readonly<Record<Voice, Tone>> = {
  boss: 'boss',
  copy: 'ghost',
  person: 'info',
  system: 'system',
  you: 'info',
};

/** Turn engine events into short notices. Returns null for events the player does not need to read. */
export function describe(event: GameEvent, { story, t, clock }: Locale): Omit<Toast, 'id'> | null {
  switch (event.type) {
    case 'clipped':
      return {
        tone: 'info',
        title: t.clipped,
        text: story.evidence.find((e) => e.id === event.evidenceId)?.label ?? t.evidenceFallback,
      };
    case 'unlocked':
      return { tone: 'good', title: t.unlocked, text: t.unlockedText };
    case 'wrongPassword':
      return {
        tone: 'bad',
        title: t.wrongPassword,
        text: t.costUp(RULES.wrongPasswordMinutes, RULES.wrongPasswordDread),
      };
    case 'stamped':
      return { tone: 'good', title: t.stampedTitle(t.stamp[event.stamp]), text: event.card };
    case 'wrongPin':
      return {
        tone: 'bad',
        title: t.wrongPin,
        text: t.costUp(RULES.wrongPinMinutes, RULES.wrongPinDread),
      };
    case 'breathed':
      return {
        tone: 'info',
        title: t.breathed,
        text: t.costDown(RULES.breatheMinutes, RULES.breatheRelief),
      };
    case 'story':
      return { tone: VOICE_TONE[event.item.voice], title: event.item.from, text: event.item.text };
    case 'meetingStarted':
      if (event.reason === 'dread') return { tone: 'bad', title: t.panic, text: t.panicText };
      if (event.reason === 'time') return { tone: 'system', title: clock(RULES.nightMinutes), text: t.midnightText };
      return null;
    case 'rejected':
      switch (event.reason) {
        case 'repeat-wrong':
          return { tone: 'info', text: t.repeatWrong };
        case 'not-clipped':
          return { tone: 'info', text: t.notClipped };
        case 'already-stamped':
          return { tone: 'info', text: t.alreadyStamped };
        case 'no-breaths':
          return { tone: 'info', text: t.noBreaths };
        case 'no-card':
          return { tone: 'info', text: t.noCard };
        default:
          return null;
      }
    case 'opened':
    case 'countered':
    case 'wrongCard':
    case 'silence':
    case 'finalOffer':
    case 'ended':
      return null;
  }
}
