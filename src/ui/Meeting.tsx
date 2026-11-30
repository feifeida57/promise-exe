import { story } from '../content/story';
import { canChoose, cards, clockText, leverage } from '../engine/select';
import type { Action, FinalChoice, GameEvent, GameState, StepResult } from '../engine/types';
import { BossFace, type Mood } from './BossFace';
import { cls, DreadMeter, SoundToggle, StampMark } from './kit';

interface Props {
  state: GameState;
  lastEvents: readonly GameEvent[];
  dispatch: (action: Action) => StepResult;
  sound: boolean;
  onToggleSound: () => void;
}

interface Reaction {
  readonly kind: 'counter' | 'wrong' | 'silent' | 'intro';
  readonly text: string;
}

const INTRO: Readonly<Record<'time' | 'dread' | 'early', string>> = {
  early: "You're early. Good. Sit.",
  time: 'Midnight. Right on time. Sit.',
  dread: "You don't remember walking here. He is already smiling.",
};

function reactionFrom(events: readonly GameEvent[], state: GameState): Reaction | null {
  for (const event of [...events].reverse()) {
    const line = 'lineId' in event ? story.meeting.find((l) => l.id === event.lineId) : undefined;
    if (event.type === 'countered' && line) return { kind: 'counter', text: line.onCounter };
    if (event.type === 'wrongCard' && line) return { kind: 'wrong', text: line.onWrong };
    if (event.type === 'silence' && line) return { kind: 'silent', text: line.onSilent };
  }
  if (state.meetingReason && state.line === 0) return { kind: 'intro', text: INTRO[state.meetingReason] };
  return null;
}

const CHOICES: readonly { choice: FinalChoice; label: string; need: string }[] = [
  { choice: 'sign', label: 'Sign it', need: '' },
  { choice: 'walk', label: 'Walk out', need: '' },
  { choice: 'writing', label: 'Put it in writing', need: 'Needs 3 countered lines' },
  { choice: 'finePrint', label: 'Read the fine print aloud', need: 'Needs 4 countered lines and both agreement cards' },
];

export function Meeting({ state, lastEvents, dispatch, sound, onToggleSound }: Props) {
  const line = story.meeting[state.line];
  const owned = cards(story, state);
  const reaction = reactionFrom(lastEvents, state);
  const lev = leverage(state);
  const mood: Mood = reaction?.kind === 'counter' ? 'cracked' : lev >= 3 ? 'tense' : 'smug';

  return (
    <div class="meeting">
      <section class="room" aria-label="Room 13B">
        <p class="room-sign">ROOM 13B · {clockText(60)}</p>
        <div class="boss-wrap">
          <BossFace mood={mood} glitch={reaction?.kind === 'counter'} />
        </div>
        <p class="nameplate">ELLIS CRANE · Director, Platform</p>
      </section>

      <section class="talk">
        <div class="talk-top">
          <span class="leverage" aria-label={`Leverage ${lev} of ${story.meeting.length}`}>
            Leverage{' '}
            {story.meeting.map((l) => (
              <i key={l.id} class={cls('pip', { on: state.countered.includes(l.id) })} />
            ))}
          </span>
          <div class="talk-tools">
            <DreadMeter dread={state.dread} />
            <SoundToggle on={sound} onToggle={onToggleSound} />
          </div>
        </div>

        {reaction && <p class={`reaction reaction--${reaction.kind}`}>“{reaction.text}”</p>}

        {state.phase === 'meeting' && line && (
          <>
            <p class="line-count">
              {state.line + 1} / {story.meeting.length}
            </p>
            <p class="boss-line">“{line.text}”</p>
            <div class="hand">
              <p class="hand-label">Counter with a card, or stay silent</p>
              {owned.length === 0 ? (
                <p class="hint">You stamped nothing in the Ledger. You have no cards.</p>
              ) : (
                <ul class="cards">
                  {owned.map((card) => (
                    <li key={card.clauseId}>
                      <button
                        type="button"
                        class="card"
                        onClick={() => dispatch({ type: 'present', clauseId: card.clauseId })}
                      >
                        <StampMark stamp={card.stamp} />
                        <span class="card-text">{card.text}</span>
                        <small>{card.promise.title}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" class="btn ghost" onClick={() => dispatch({ type: 'silent' })}>
                Stay silent
              </button>
              <p class="small">A wrong card raises dread by 15. At 100 dread, your hand signs for you.</p>
            </div>
          </>
        )}

        {state.phase === 'final' && (
          <div class="final">
            <p class="boss-line">“{story.final.text}”</p>
            <div class="contract" aria-hidden="true">
              <p class="contract-title">PROMISE EXTENSION AGREEMENT</p>
              <p>Employee #0413 · Signature ______________</p>
            </div>
            <div class="choices">
              {CHOICES.map((option) => {
                const open = canChoose(story, state, option.choice);
                return (
                  <button
                    type="button"
                    key={option.choice}
                    class={cls('choice', { locked: !open, sign: option.choice === 'sign' })}
                    disabled={!open}
                    onClick={() => dispatch({ type: 'choose', choice: option.choice })}
                  >
                    <span>{option.label}</span>
                    {!open && <small>{option.need}</small>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
