import type { ComponentChildren } from 'preact';
import { useMemo, useRef, useState } from 'preact/hooks';
import { analyze, EMPTY_INPUT, EXAMPLE_INPUT, type CardKind, type PromiseInput, type Proof } from '../ledger/analyze';
import { cls } from './kit';

const KIND_LABEL: Readonly<Record<CardKind, string>> = {
  reward: 'Reward',
  timeline: 'Timeline',
  condition: 'Condition',
  proof: 'Proof',
};

const PROOFS: readonly { value: Proof; label: string }[] = [
  { value: 'writing', label: 'In writing (email, document)' },
  { value: 'chat', label: 'In a chat message' },
  { value: 'verbal', label: 'Spoken only' },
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
  const [input, setInput] = useState<PromiseInput>(EMPTY_INPUT);
  const [copied, setCopied] = useState(false);
  const emailRef = useRef<HTMLTextAreaElement>(null);
  const result = useMemo(() => analyze(input), [input]);
  const ready = input.what.trim() !== '';
  const emailText = `Subject: ${result.email.subject}\n\n${result.email.body}`;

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
        <p class="title-kicker">Outside the game</p>
        <h1>Your Ledger</h1>
        <p class="yl-sub">
          Break one real promise into clauses before you count on it. Nothing you type is saved or sent.
        </p>
        <div class="yl-actions">
          <button type="button" class="btn ghost" onClick={onBack}>
            ← Back
          </button>
          <button type="button" class="btn ghost" onClick={() => load(EXAMPLE_INPUT)}>
            Try Crane's promise
          </button>
          <button type="button" class="btn ghost" onClick={() => load(EMPTY_INPUT)}>
            Clear
          </button>
        </div>
      </header>

      <div class="yl-grid">
        <form class="yl-form" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
          <Field id="yl-who" label="Who made the promise?">
            <input
              id="yl-who"
              type="text"
              value={input.who}
              placeholder="Sam Lee, my manager"
              onInput={(e) => update('who', e.currentTarget.value)}
            />
          </Field>
          <Field id="yl-what" label="What did they promise?">
            <textarea
              id="yl-what"
              rows={3}
              value={input.what}
              placeholder="A promotion to Senior Engineer"
              onInput={(e) => update('what', e.currentTarget.value)}
            />
          </Field>
          <Field id="yl-when" label="When will it happen?">
            <input
              id="yl-when"
              type="text"
              value={input.when}
              placeholder="March 2027, or leave it empty"
              onInput={(e) => update('when', e.currentTarget.value)}
            />
          </Field>
          <Field id="yl-condition" label="On what condition?">
            <input
              id="yl-condition"
              type="text"
              value={input.condition}
              placeholder="If I ship the new app by June"
              onInput={(e) => update('condition', e.currentTarget.value)}
            />
          </Field>
          <fieldset class="field">
            <legend>How was it said?</legend>
            <div class="radio-row">
              {PROOFS.map((option) => (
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
            Someone else heard it
          </label>
          <label class="toggle">
            <input
              type="checkbox"
              checked={input.asksSignature}
              onChange={(e) => update('asksSignature', e.currentTarget.checked)}
            />
            They want me to sign something
          </label>
        </form>

        <section class="yl-result" aria-live="polite">
          {!ready ? (
            <p class="hint">Type what was promised. The clauses show up here.</p>
          ) : (
            <>
              <div class="yl-verdict">
                <span class={`rating rating--${result.rating.toLowerCase()}`}>{result.rating.toUpperCase()}</span>
                <span class="small">Risk score {result.score}</span>
              </div>
              <ul class="yl-cards">
                {result.cards.map((card) => (
                  <li key={card.kind} class={cls('yl-card', { risky: !card.ok })}>
                    <span class="clause-kind">{KIND_LABEL[card.kind]}</span>
                    <span class="yl-card-text">{card.text}</span>
                    <span class={cls('yl-mark', { risky: !card.ok })}>{card.ok ? 'OK' : 'RISK'}</span>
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
                  <h2>Follow-up email</h2>
                  <button type="button" class="btn primary" onClick={copy}>
                    {copied ? 'Copied' : 'Copy email'}
                  </button>
                </div>
                <label class="sr-only" for="yl-email">
                  Email draft
                </label>
                <textarea id="yl-email" ref={emailRef} readOnly rows={14} value={emailText} />
              </div>
            </>
          )}
          <p class="small">A thinking aid, not legal advice.</p>
        </section>
      </div>
    </div>
  );
}
