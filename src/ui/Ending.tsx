import { story } from '../content/story';
import { clauseCount } from '../engine/select';
import type { GameState } from '../engine/types';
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
  const ending = story.endings.find((e) => e.id === state.ending);
  if (!ending) return null;
  const lines = state.panicked && ending.panicLine ? [ending.panicLine, ...ending.lines.slice(1)] : ending.lines;
  const stats: readonly [string, string][] = [
    ['Evidence clipped', `${state.clipped.length}/${story.evidence.length}`],
    ['Clauses stamped', `${Object.keys(state.stamps).length}/${clauseCount(story)}`],
    ['Lines countered', `${state.countered.length}/${story.meeting.length}`],
    ['Wrong pins', String(state.wrongPins)],
    ['Minutes used', `${state.minute}/60`],
  ];

  return (
    <div class={`ending ending--${ending.tone}`}>
      <p class="ending-kicker">Night #{state.night} · ending</p>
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
        <p>
          Endings found {memory.found.length}/{story.endings.length}
        </p>
        <ul>
          {story.endings.map((e) => (
            <li key={e.id} class={cls('gallery-item', { 'is-found': memory.found.includes(e.id) })}>
              {memory.found.includes(e.id) ? e.title : '? ? ?'}
            </li>
          ))}
        </ul>
      </div>
      <div class="ending-actions">
        <button type="button" class="btn primary big" onClick={onAgain}>
          Begin night #{memory.night}
        </button>
        <button type="button" class="btn ghost" onClick={onYourLedger}>
          Your Ledger: check a real promise
        </button>
        <button type="button" class="btn ghost" onClick={onTitle}>
          Title screen
        </button>
      </div>
      <p class="lesson">
        Outside the game: ask for promises in writing, with a date and a condition. Read the fine print before you sign.
      </p>
    </div>
  );
}
