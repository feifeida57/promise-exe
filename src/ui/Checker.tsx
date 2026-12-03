import { useMemo, useState } from 'preact/hooks';
import { checkMessage } from '../checker/check';
import type { CheckResult } from '../checker/types';
import { ReportLinks } from './Ending';
import { highlight } from './highlight';
import { useLocale } from './i18n';

/** R7: paste a message, see its scam signals. The text lives in this component's memory only. */
export function Checker({ onBack }: { onBack: () => void }) {
  const { lang, t } = useLocale();
  const [text, setText] = useState('');
  const [result, setResult] = useState<{ text: string; check: CheckResult } | null>(null);
  const pieces = useMemo(
    () => (result ? highlight(result.text, result.check.signals.map((s) => s.quote)) : []),
    [result],
  );

  const run = (value: string) => setResult(value.trim() === '' ? null : { text: value, check: checkMessage(value, lang) });

  return (
    <main class="checker">
      <div class="checker-card">
        <button type="button" class="btn ghost back" onClick={onBack}>
          ← {t.back}
        </button>
        <h1>{t.checkerTitle}</h1>
        <p>{t.checkerIntro}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(text);
          }}
        >
          <label class="label" for="checker-text">
            {t.checkerLabel}
          </label>
          <textarea
            id="checker-text"
            rows={6}
            value={text}
            placeholder={t.checkerPlaceholder}
            autoComplete="off"
            spellcheck={false}
            onInput={(e) => setText(e.currentTarget.value)}
          />
          <div class="checker-actions">
            <button type="submit" class="btn primary" disabled={text.trim() === ''}>
              {t.checkButton}
            </button>
            <button
              type="button"
              class="btn ghost"
              onClick={() => {
                setText('');
                setResult(null);
              }}
            >
              {t.clear}
            </button>
            <span class="muted">{t.examplesLabel}</span>
            {t.examples.map((example) => (
              <button
                type="button"
                key={example.label}
                class="btn"
                onClick={() => {
                  setText(example.text);
                  run(example.text);
                }}
              >
                {example.label}
              </button>
            ))}
          </div>
        </form>
        <p class="privacy">🔒 {t.privacy}</p>

        {result && (
          <section class="checker-result" aria-live="polite">
            <p class={`risk risk--${result.check.risk}`}>
              {t.riskLabel}: <b>{t.risk[result.check.risk]}</b>
            </p>
            <blockquote class="checked-text">
              {pieces.map((piece, i) => (piece.hit ? <mark key={i}>{piece.text}</mark> : <span key={i}>{piece.text}</span>))}
            </blockquote>
            <h2>{t.signalsTitle}</h2>
            {result.check.signals.length === 0 ? (
              <p class="muted">{t.noSignals}</p>
            ) : (
              <ul class="signals">
                {result.check.signals.map((signal) => (
                  <li key={signal.id}>
                    <b>{signal.title}</b>
                    <p>{signal.why}</p>
                    <small>
                      {t.matched}: <mark>{signal.quote}</mark>
                    </small>
                  </li>
                ))}
              </ul>
            )}
            {result.check.advice.length > 0 && (
              <>
                <h2>{t.adviceTitle}</h2>
                <ul>
                  {result.check.advice.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </>
            )}
            <h2>{t.report}</h2>
            <ReportLinks />
          </section>
        )}
      </div>
    </main>
  );
}
