import { useState } from 'preact/hooks';
import { RULES } from '../engine/rules';
import { proofFor } from '../engine/select';
import type { Action, GameState } from '../engine/types';
import { useLocale } from './i18n';
import { cls, StampMark } from './kit';

export function Ledger({ state, dispatch }: { state: GameState; dispatch: (action: Action) => void }) {
  const { story, t } = useLocale();
  const [clauseId, setClauseId] = useState<string | null>(null);
  const [evidenceId, setEvidenceId] = useState<string | null>(null);
  const clipped = story.evidence.filter((e) => state.clipped.includes(e.id));
  const used = new Set(Object.values(state.stamps));
  const docTitle = (docId: string): string => story.documents.find((d) => d.id === docId)?.title ?? '';
  const clauseText = (id: string): string => story.promises.flatMap((p) => p.clauses).find((c) => c.id === id)?.text ?? '';
  const evidenceLabel = (id: string): string => story.evidence.find((e) => e.id === id)?.label ?? '';

  const pin = () => {
    if (!clauseId || !evidenceId) return;
    dispatch({ type: 'pin', clauseId, evidenceId });
    setClauseId(null);
    setEvidenceId(null);
  };

  return (
    <div class="ledger">
      <p class="ledger-intro">{t.ledgerIntro}</p>
      <div class="ledger-grid">
        <section class="promises" aria-label={t.promises}>
          {story.promises.map((promise) => (
            <article class="promise" key={promise.id}>
              <header>
                <span class="promise-id">{promise.id.toUpperCase()}</span>
                <h3>{promise.title}</h3>
                <span class="promise-src">{promise.source}</span>
              </header>
              <blockquote>“{promise.quote}”</blockquote>
              <ul class="clauses">
                {promise.clauses.map((clause) => {
                  const stampedWith = state.stamps[clause.id];
                  const proof = stampedWith === undefined ? undefined : proofFor(story, clause.id, stampedWith);
                  const selected = clauseId === clause.id;
                  return (
                    <li key={clause.id}>
                      <button
                        type="button"
                        class={cls('clause', { selected, stamped: proof !== undefined })}
                        aria-pressed={selected}
                        disabled={proof !== undefined}
                        onClick={() => setClauseId(selected ? null : clause.id)}
                      >
                        <span class="clause-kind">{t.clauseKind[clause.kind]}</span>
                        <span class="clause-text">{clause.text}</span>
                        {proof && (
                          <span class="clause-proof">
                            <StampMark stamp={proof.stamp} />
                            <span class="clause-card">{proof.card}</span>
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </section>

        <aside class="board" aria-label={t.evidenceBoard}>
          <h3>
            {t.evidenceBoard}{' '}
            <span class="count">
              {clipped.length}/{story.evidence.length}
            </span>
          </h3>
          {clipped.length === 0 ? (
            <p class="hint">{t.boardHint}</p>
          ) : (
            <ul class="chips">
              {clipped.map((evidence) => {
                const selected = evidenceId === evidence.id;
                return (
                  <li key={evidence.id}>
                    <button
                      type="button"
                      class={cls('chip', { selected, used: used.has(evidence.id) })}
                      aria-pressed={selected}
                      onClick={() => setEvidenceId(selected ? null : evidence.id)}
                    >
                      <span>{evidence.label}</span>
                      <small>{docTitle(evidence.docId)}</small>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div class="pin-bar">
            <p class="pin-pair">
              <span class={cls('slot', { filled: clauseId !== null })}>
                {clauseId ? clauseText(clauseId) : t.pickClause}
              </span>
              <span class="pin-arrow" aria-hidden="true">
                ⟵
              </span>
              <span class={cls('slot', { filled: evidenceId !== null })}>
                {evidenceId ? evidenceLabel(evidenceId) : t.pickEvidence}
              </span>
            </p>
            <button type="button" class="btn primary" disabled={!clauseId || !evidenceId} onClick={pin}>
              {t.pin(RULES.pinMinutes)}
            </button>
            <p class="small">{t.wrongPinNote(RULES.wrongPinMinutes)}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
