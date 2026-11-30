import { story } from '../content/story';
import { RULES } from '../engine/rules';
import type { GameEvent, Voice } from '../engine/types';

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

const evidenceLabel = (id: string): string => story.evidence.find((e) => e.id === id)?.label ?? 'evidence';

/** Turn engine events into short notices. Returns null for events the player does not need to read. */
export function describe(event: GameEvent): Omit<Toast, 'id'> | null {
  switch (event.type) {
    case 'clipped':
      return { tone: 'info', title: 'Clipped', text: evidenceLabel(event.evidenceId) };
    case 'unlocked':
      return { tone: 'good', title: 'Unlocked', text: 'promise_exe.log opened up.' };
    case 'wrongPassword':
      return {
        tone: 'bad',
        title: 'Wrong password',
        text: `−${RULES.wrongPasswordMinutes} min, +${RULES.wrongPasswordDread} dread`,
      };
    case 'stamped':
      return { tone: 'good', title: `Stamped ${event.stamp}`, text: event.card };
    case 'wrongPin':
      return {
        tone: 'bad',
        title: "It doesn't hold",
        text: `−${RULES.wrongPinMinutes} min, +${RULES.wrongPinDread} dread`,
      };
    case 'breathed':
      return {
        tone: 'info',
        title: 'You breathe',
        text: `−${RULES.breatheMinutes} min, −${RULES.breatheRelief} dread`,
      };
    case 'story':
      return { tone: VOICE_TONE[event.item.voice], title: event.item.from, text: event.item.text };
    case 'meetingStarted':
      if (event.reason === 'dread') return { tone: 'bad', title: 'Panic', text: 'You blink. You are already in Room 13B.' };
      if (event.reason === 'time') return { tone: 'system', title: '12:00 AM', text: 'Midnight. Room 13B.' };
      return null;
    case 'rejected':
      switch (event.reason) {
        case 'repeat-wrong':
          return { tone: 'info', text: 'You already tried that pairing.' };
        case 'not-clipped':
          return { tone: 'info', text: 'Clip that line first.' };
        case 'already-stamped':
          return { tone: 'info', text: 'That clause is already stamped.' };
        case 'no-breaths':
          return { tone: 'info', text: 'You cannot calm down any further.' };
        case 'no-card':
          return { tone: 'info', text: 'You do not have that card.' };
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
