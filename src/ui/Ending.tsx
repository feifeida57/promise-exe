import type { ChapterState } from '../chapter/types';
import { useLocale } from './i18n';
import { cls } from './kit';

/** R5: the ending's title and lines. "Hang Up" uses its lost lines once Mark had sent money (R5.4). */
export function Ending({ state, onContinue }: { state: ChapterState; onContinue: () => void }) {
  const { chapter, t } = useLocale();
  const ending = chapter.endings.find((e) => e.id === state.ending);
  if (!ending) return null;
  const lines = ending.id === 'hangup' && state.taken > 0 && ending.lostLines ? ending.lostLines : ending.lines;
  return (
    <main class={`ending ending--${ending.id}`}>
      <div class="ending-card">
        <p class="label">{t.endingLabel}</p>
        <h1>{ending.title}</h1>
        {lines.map((line, i) => (
          <p key={line} class="ending-line" style={{ animationDelay: `${0.6 + i * 0.9}s` }}>
            {line}
          </p>
        ))}
        <p class="ending-taken">{t.taken(state.taken)}</p>
        <button type="button" class="btn primary big" autoFocus onClick={onContinue}>
          {t.continueToDebrief}
        </button>
      </div>
    </main>
  );
}

interface DebriefProps {
  state: ChapterState;
  onAgain: () => void;
  onCheck: () => void;
  onTitle: () => void;
}

/** R6: all eight red flags (the ones you saw marked), what to do, where to report, what comes next. */
export function Debrief({ state, onAgain, onCheck, onTitle }: DebriefProps) {
  const { chapter, t } = useLocale();
  return (
    <main class="debrief">
      <div class="debrief-card">
        <h1>{chapter.debrief.title}</h1>
        <h2>{t.flagsTitle}</h2>
        <ol class="flag-cards">
          {chapter.flags.map((flag) => {
            const seen = state.flags.includes(flag.id);
            return (
              <li key={flag.id} class={cls('flag-card', { 'flag-card--seen': seen })}>
                <b>{flag.title}</b>
                <p>{flag.tip}</p>
                <small>{seen ? `✓ ${t.seen}` : t.notSeen}</small>
              </li>
            );
          })}
        </ol>
        <div class="debrief-cols">
          <section>
            <h2>{t.whatToDo}</h2>
            <ul>
              {chapter.debrief.actions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{t.report}</h2>
            <ReportLinks />
          </section>
        </div>
        <h2>{t.comingNext}</h2>
        <div class="teasers">
          {chapter.teasers.map((teaser) => (
            <div key={teaser.id} class="chapter chapter--locked">
              <span class="chapter-name">{teaser.title}</span>
              <span class="chapter-blurb">{teaser.blurb}</span>
              <span class="chapter-lock">🔒 {t.locked}</span>
            </div>
          ))}
        </div>
        <div class="debrief-actions">
          <button type="button" class="btn primary big" onClick={onAgain}>
            {t.playAgain}
          </button>
          <button type="button" class="btn" onClick={onCheck}>
            {t.checkMessage}
          </button>
          <button type="button" class="btn ghost" onClick={onTitle}>
            {t.toTitle}
          </button>
        </div>
      </div>
    </main>
  );
}

/** FTC and FBI IC3, each in a new tab. */
export function ReportLinks() {
  const { chapter, t } = useLocale();
  return (
    <ul class="report-links">
      {chapter.debrief.report.map((link) => (
        <li key={link.url}>
          <a href={link.url} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>{' '}
          <span class="muted">{t.newTab}</span>
        </li>
      ))}
    </ul>
  );
}
