import type { ComponentChildren } from 'preact';
import { useMemo, useRef, useState } from 'preact/hooks';
import { analyze, EMPTY_INPUT, exampleInput, type PromiseInput, type Proof } from '../ledger/analyze';
import { useLocale } from './i18n';
import { cls } from './kit';
import type { Strings } from './strings';

const proofs = (t: Strings): readonly { value: Proof; label: string }[] => [
  { value: 'writing', label: t.proofWriting },
  { value: 'chat', label: t.proofChat },
  { value: 'verbal', label: t.proofVerbal },
];

function Field({ id, label, children }: { id: string; label: string; children: ComponentChildren }) {
  return (
    <div class="field">
      <label for={id}>{label}</label>
      {children}
    </div>
  );
}

/** R8: check one real-life promise. Input lives in component state only: never stored, never sent. */
export function YourLedger({ onBack }: { onBack: () => void }) {
  const { lang, t } = useLocale();
  const [input, setInput] = useState<PromiseInput>(EMPTY_INPUT);
  const [copied, setCopied] = useState(false);
  const emailRef = useRef<HTMLTextAreaElement>(null);
  const result = useMemo(() => analyze(input, lang), [input, lang]);
  const ready = input.what.trim() !== '';
  const emailText = `${t.emailSubject(result.email.subject)}\n\n${result.email.body}`;

  function update<K extends keyof PromiseInput>(key: K, value: PromiseInput[K]): void {
    setInput((current) => ({ ...current, [key]: value }));
    setCopied(false);
  }

  function load(next: PromiseInput): void {
    setInput(next);
    setCopied(false);
  }

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(emailText);
      setCopied(true);
    } catch {
      // No clipboard access: select the text so the player can copy it by hand.
      emailRef.current?.select();
    }
  }

  return (
    <div class="your-ledger">
      <header class="yl-head">
        <p class="title-kicker">{t.ylKicker}</p>
        <h1>{t.yourLedger}</h1>
        <p class="yl-sub">{t.ylSub}</p>
        <div class="yl-actions">
          <button type="button" class="btn ghost" onClick={onBack}>
            {t.back}
          </button>
          <button type="button" class="btn ghost" onClick={() => load(exampleInput(lang))}>
            {t.tryCrane}
          </button>
          <button type="button" class="btn ghost" onClick={() => load(EMPTY_INPUT)}>
            {t.clear}
          </button>
        </div>
      </header>

      <div class="yl-grid">
        <form class="yl-form" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
          <Field id="yl-who" label={t.whoLabel}>
            <input
              id="yl-who"
              type="text"
              value={input.who}
              placeholder={t.whoPlaceholder}
              onInput={(e) => update('who', e.currentTarget.value)}
            />
          </Field>
          <Field id="yl-what" label={t.whatLabel}>
            <textarea
              id="yl-what"
              rows={3}
              value={input.what}
              placeholder={t.whatPlaceholder}
              onInput={(e) => update('what', e.currentTarget.value)}
            />
          </Field>
          <Field id="yl-when" label={t.whenLabel}>
            <input
              id="yl-when"
              type="text"
              value={input.when}
              placeholder={t.whenPlaceholder}
              onInput={(e) => update('when', e.currentTarget.value)}
            />
          </Field>
          <Field id="yl-condition" label={t.conditionLabel}>
            <input
              id="yl-condition"
              type="text"
              value={input.condition}
              placeholder={t.conditionPlaceholder}
              onInput={(e) => update('condition', e.currentTarget.value)}
            />
          </Field>
          <fieldset class="field">
            <legend>{t.proofLegend}</legend>
            <div class="radio-row">
              {proofs(t).map((option) => (
                <label class="toggle" key={option.value}>
                  <input
                    type="radio"
                    name="yl-proof"
                    value={option.value}
                    checked={input.proof === option.value}
                    onChange={() => update('proof', option.value)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label class="toggle">
            <input
              type="checkbox"
              checked={input.witness}
              onChange={(e) => update('witness', e.currentTarget.checked)}
            />
            {t.witness}
          </label>
          <label class="toggle">
            <input
              type="checkbox"
              checked={input.asksSignature}
              onChange={(e) => update('asksSignature', e.currentTarget.checked)}
            />
            {t.asksSignature}
          </label>
        </form>

        <section class="yl-result" aria-live="polite">
          {!ready ? (
            <p class="hint">{t.ylHint}</p>
          ) : (
            <>
              <div class="yl-verdict">
                <span class={`rating rating--${result.rating.toLowerCase()}`}>{t.rating[result.rating]}</span>
                <span class="small">{t.riskScore(result.score)}</span>
              </div>
              <ul class="yl-cards">
                {result.cards.map((card) => (
                  <li key={card.kind} class={cls('yl-card', { risky: !card.ok })}>
                    <span class="clause-kind">{t.cardKind[card.kind]}</span>
                    <span class="yl-card-text">{card.text}</span>
                    <span class={cls('yl-mark', { risky: !card.ok })}>{card.ok ? t.ok : t.risk}</span>
                  </li>
                ))}
              </ul>
              {result.flags.length > 0 && (
                <ul class="yl-flags">
                  {result.flags.map((flag) => (
                    <li key={flag.id}>
                      <b>{flag.title}</b>
                      <span>{flag.advice}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div class="email">
                <div class="email-head">
                  <h2>{t.emailHeading}</h2>
                  <button type="button" class="btn primary" onClick={copy}>
                    {copied ? t.copied : t.copyEmail}
                  </button>
                </div>
                <label class="sr-only" for="yl-email">
                  {t.emailDraft}
                </label>
                <textarea id="yl-email" ref={emailRef} readOnly rows={14} value={emailText} />
              </div>
            </>
          )}
          <p class="small">{t.disclaimer}</p>
        </section>
      </div>
    </div>
  );
}
