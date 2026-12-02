import { RULES } from '../engine/rules';
import { clauseCount } from '../engine/select';
import type { GameState } from '../engine/types';
import { useLocale } from './i18n';
import { cls } from './kit';
import type { Memory } from './storage';

interface Props {
  state: GameState;
  memory: Memory;
  onAgain: () => void;
  onTitle: () => void;
  onYourLedger: () => void;
}

export function Ending({ state, memory, onAgain, onTitle, onYourLedger }: Props) {
  const { story, t } = useLocale();
  const ending = story.endings.find((e) => e.id === state.ending);
  if (!ending) return null;
  const lines = state.panicked && ending.panicLine ? [ending.panicLine, ...ending.lines.slice(1)] : ending.lines;
  const stats: readonly [string, string][] = [
    [t.statClipped, `${state.clipped.length}/${story.evidence.length}`],
    [t.statStamped, `${Object.keys(state.stamps).length}/${clauseCount(story)}`],
    [t.statCountered, `${state.countered.length}/${story.meeting.length}`],
    [t.statWrongPins, String(state.wrongPins)],
    [t.statMinutes, `${state.minute}/${RULES.nightMinutes}`],
  ];

  return (
    <div class={`ending ending--${ending.tone}`}>
      <p class="ending-kicker">{t.endingKicker(state.night)}</p>
      <h1 class="ending-title glitch-text" data-text={ending.title}>
        {ending.title}
      </h1>
      <div class="ending-lines">
        {lines.map((line, i) => (
          <p key={i} style={{ animationDelay: `${0.4 + i * 0.9}s` }}>
            {line}
          </p>
        ))}
      </div>
      <dl class="stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div class="gallery">
        <p>{t.endingsFound(memory.found.length, story.endings.length)}</p>
        <ul>
          {story.endings.map((e) => (
            <li key={e.id} class={cls('gallery-item', { 'is-found': memory.found.includes(e.id) })}>
              {memory.found.includes(e.id) ? e.title : t.unknownEnding}
            </li>
          ))}
        </ul>
      </div>
      <div class="ending-actions">
        <button type="button" class="btn primary big" onClick={onAgain}>
          {t.beginNight(memory.night)}
        </button>
        <button type="button" class="btn ghost" onClick={onYourLedger}>
          {t.yourLedgerCheck}
        </button>
        <button type="button" class="btn ghost" onClick={onTitle}>
          {t.titleScreen}
        </button>
      </div>
      <p class="lesson">{t.lesson}</p>
    </div>
  );
}
