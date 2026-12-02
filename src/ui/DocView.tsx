import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { DreadBand } from '../engine/select';
import type { Action, Block, GameState, Part, StoryDocument, Voice } from '../engine/types';
import { useLocale } from './i18n';
import { cls } from './kit';
import { hashString, scramble } from './scramble';
import type { Strings } from './strings';

const SCRAMBLE_RATE: Readonly<Record<DreadBand, number>> = { calm: 0, uneasy: 0, dread: 0.14, panic: 0.28 };

/** The meta line of an opened document. Story data never states the lock; it changes during the night. */
export function openedMeta(doc: StoryDocument, t: Strings): string {
  return doc.locked ? t.unlockedMeta(doc.meta) : doc.meta;
}

interface Props {
  doc: StoryDocument;
  state: GameState;
  band: DreadBand;
  dispatch: (action: Action) => void;
}

export function DocView({ doc, state, band, dispatch }: Props) {
  const rate = SCRAMBLE_RATE[band];
  const { t, clock } = useLocale();
  // The seed shifts every few minutes, so decayed words move as the night goes on.
  const seed = hashString(doc.id) + Math.floor(state.minute / 6);
  let counter = 0;

  const text = (value: string): ComponentChildren => {
    counter += 1;
    if (rate === 0) return value;
    return scramble(value, seed + counter * 97, rate).map((word, i) =>
      word.glitched ? (
        <span key={i} class="decay" aria-label={word.original}>
          {word.text}
        </span>
      ) : (
        word.text
      ),
    );
  };

  const part = (p: Part, i: number): ComponentChildren => {
    if (typeof p === 'string') return <span key={i}>{text(p)}</span>;
    const clipped = state.clipped.includes(p.evidence);
    return (
      <button
        key={i}
        type="button"
        class={cls('clip', { clipped })}
        aria-pressed={clipped}
        title={clipped ? t.onBoard : t.clipAs}
        onClick={() => dispatch({ type: 'clip', evidenceId: p.evidence })}
      >
        {p.text}
        {clipped && <span class="clip-tag">{t.clippedTag}</span>}
      </button>
    );
  };

  const block = (b: Block, i: number): ComponentChildren => {
    switch (b.kind) {
      case 'p':
        return <p key={i}>{b.parts.map(part)}</p>;
      case 'msg':
        return (
          <Message key={i} from={b.from} time={b.time} voice={b.voice}>
            {b.parts.map(part)}
          </Message>
        );
      case 'table':
        return (
          <table key={i} class="sheet">
            <thead>
              <tr>
                {b.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>{text(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
    }
  };

  const live = state.feed.filter((item) => item.threadId === doc.id);

  return (
    <article class={`doc doc--${doc.app}`}>
      <header class="doc-head">
        <h2>{doc.title}</h2>
        <p class="doc-sub">
          {doc.from} · {openedMeta(doc, t)}
        </p>
        {doc.status && <p class={cls('presence', { haunted: doc.status.startsWith(t.onlinePrefix) })}>{doc.status}</p>}
      </header>
      <div class="doc-body">
        {doc.body.map(block)}
        {live.map((item) => (
          <Message key={item.eventId} from={item.from} time={t.today(clock(item.minute))} voice={item.voice} fresh>
            {text(item.text)}
          </Message>
        ))}
      </div>
    </article>
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function Message({
  from,
  time,
  voice,
  fresh = false,
  children,
}: {
  from: string;
  time: string;
  voice: Voice;
  fresh?: boolean;
  children: ComponentChildren;
}) {
  return (
    <div class={cls(`msg msg--${voice}`, { fresh })}>
      <div class="msg-avatar" aria-hidden="true">
        {initials(from)}
      </div>
      <div class="msg-main">
        <div class="msg-head">
          <b>{from}</b>
          <time>{time}</time>
        </div>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function LockedView({ doc, onUnlock }: { doc: StoryDocument; onUnlock: (password: string) => void }) {
  const [value, setValue] = useState('');
  const { t } = useLocale();
  return (
    <article class="doc doc--locked">
      <header class="doc-head">
        <h2>{doc.title}</h2>
        <p class="doc-sub">
          {doc.from} · {t.lockedSub(doc.meta)}
        </p>
      </header>
      <form
        class="lock"
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onUnlock(value);
          setValue('');
        }}
      >
        <p class="lock-icon" aria-hidden="true">
          ⛓
        </p>
        <p>{t.fileLocked}</p>
        <p class="lock-hint">{doc.locked?.prompt}</p>
        <label class="sr-only" for="lock-input">
          {t.password}
        </label>
        <input
          id="lock-input"
          type="password"
          autoComplete="off"
          value={value}
          onInput={(e) => setValue(e.currentTarget.value)}
          placeholder={t.password}
        />
        <button class="btn primary" type="submit">
          {t.unlock}
        </button>
        <p class="small">{t.wrongPasswordNote}</p>
      </form>
    </article>
  );
}
