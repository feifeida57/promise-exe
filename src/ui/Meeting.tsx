import { RULES } from '../engine/rules';
import { canChoose, cards, leverage } from '../engine/select';
import type { Action, FinalChoice, GameEvent, GameState, Story, StepResult } from '../engine/types';
import { RoomScene, type Mood } from './Crane';
import { useLocale } from './i18n';
import { cls, DreadMeter, SoundToggle, StampMark } from './kit';
import type { Strings } from './strings';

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

function reactionFrom(events: readonly GameEvent[], state: GameState, story: Story, t: Strings): Reaction | null {
  for (const event of [...events].reverse()) {
    const line = 'lineId' in event ? story.meeting.find((l) => l.id === event.lineId) : undefined;
    if (event.type === 'countered' && line) return { kind: 'counter', text: line.onCounter };
    if (event.type === 'wrongCard' && line) return { kind: 'wrong', text: line.onWrong };
    if (event.type === 'silence' && line) return { kind: 'silent', text: line.onSilent };
  }
  if (state.meetingReason && state.line === 0) return { kind: 'intro', text: t.intro[state.meetingReason] };
  return null;
}

const CHOICES: readonly FinalChoice[] = ['sign', 'walk', 'writing', 'finePrint'];

const need = (choice: FinalChoice, t: Strings): string =>
  choice === 'writing' ? t.needWriting : choice === 'finePrint' ? t.needFinePrint : '';

export function Meeting({ state, lastEvents, dispatch, sound, onToggleSound }: Props) {
  const { story, t, clock } = useLocale();
  const line = story.meeting[state.line];
  const owned = cards(story, state);
  const reaction = reactionFrom(lastEvents, state, story, t);
  const lev = leverage(state);
  const mood: Mood = reaction?.kind === 'counter' ? 'cracked' : lev >= 3 ? 'tense' : 'smug';

  return (
    <div class="meeting">
      <section class="room" aria-label={t.room}>
        <p class="room-sign">{t.roomSign(clock(RULES.nightMinutes))}</p>
        <RoomScene mood={mood} beat={`${state.line}:${state.wrongCards}`} paper={state.phase === 'final'} />
      </section>

      <section class="talk">
        <div class="talk-top">
          <span class="leverage" aria-label={t.leverageLabel(lev, story.meeting.length)}>
            {t.leverage}{' '}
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
              <p class="hand-label">{t.handLabel}</p>
              {owned.length === 0 ? (
                <p class="hint">{t.noCards}</p>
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
                {t.staySilent}
              </button>
              <p class="small">{t.wrongCardNote}</p>
            </div>
          </>
        )}

        {state.phase === 'final' && (
          <div class="final">
            <p class="boss-line">“{story.final.text}”</p>
            <div class="contract" aria-hidden="true">
              <p class="contract-title">{t.contractTitle}</p>
              <p>{t.contractLine}</p>
            </div>
            <div class="choices">
              {CHOICES.map((choice) => {
                const open = canChoose(story, state, choice);
                return (
                  <button
                    type="button"
                    key={choice}
                    class={cls('choice', { locked: !open, sign: choice === 'sign' })}
                    disabled={!open}
                    onClick={() => dispatch({ type: 'choose', choice })}
                  >
                    <span>{t.choice[choice]}</span>
                    {!open && <small>{need(choice, t)}</small>}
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
