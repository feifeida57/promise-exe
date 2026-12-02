import { useState } from 'preact/hooks';
import { RULES } from '../engine/rules';
import { clauseCount, dreadBand } from '../engine/select';
import type { Action, AppId, GameState, StepResult } from '../engine/types';
import { Reflection } from './Crane';
import { DocView, LockedView, openedMeta } from './DocView';
import { useLocale } from './i18n';
import { cls, DreadMeter, Icon, SoundToggle, type ViewId } from './kit';
import { Ledger } from './Ledger';

const VIEWS: readonly ViewId[] = ['mail', 'chat', 'files', 'calendar', 'ledger'];

interface Props {
  state: GameState;
  dispatch: (action: Action) => StepResult;
  sound: boolean;
  onToggleSound: () => void;
}

export function Desktop({ state, dispatch, sound, onToggleSound }: Props) {
  const [view, setView] = useState<ViewId>('mail');
  const [selected, setSelected] = useState<Partial<Record<AppId, string>>>({});
  const [armed, setArmed] = useState(false);
  const { story, t, clock } = useLocale();
  const band = dreadBand(state.dread);
  const openCost = state.dread >= RULES.panicDread ? RULES.openMinutesPanic : RULES.openMinutes;
  const stamped = Object.keys(state.stamps).length;

  const unread = (app: ViewId): number =>
    app === 'ledger' ? 0 : story.documents.filter((d) => d.app === app && !state.opened.includes(d.id)).length;

  const select = (app: AppId, docId: string) => {
    setSelected((current) => ({ ...current, [app]: docId }));
    const doc = story.documents.find((d) => d.id === docId);
    if (doc && (!doc.locked || state.unlocked.includes(docId))) dispatch({ type: 'open', docId });
  };

  const unlock = (docId: string, password: string) => {
    const result = dispatch({ type: 'unlock', docId, password });
    if (result.state.unlocked.includes(docId)) dispatch({ type: 'open', docId });
  };

  const app: AppId | null = view === 'ledger' ? null : view;
  const docs = app ? story.documents.filter((d) => d.app === app) : [];
  const current = docs.find((d) => d.id === (app ? selected[app] : undefined));
  const minutesLeft = RULES.nightMinutes - state.minute;

  return (
    <div class="desktop">
      <header class="topbar">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true" />
          {t.brand}
        </div>
        <div class="clock" aria-label={t.clockLabel(clock(state.minute), minutesLeft)}>
          {clock(state.minute)}
          <small>{t.toMidnight(minutesLeft)}</small>
        </div>
        <DreadMeter dread={state.dread} />
        <div class="topbar-actions">
          <SoundToggle on={sound} onToggle={onToggleSound} />
          <button
            type="button"
            class="btn ghost"
            disabled={state.breaths >= RULES.maxBreaths}
            onClick={() => dispatch({ type: 'breathe' })}
            title={t.breatheTitle}
          >
            {t.breathe(RULES.maxBreaths - state.breaths)}
          </button>
          <button
            type="button"
            class={cls('btn', { danger: armed })}
            onClick={() => (armed ? dispatch({ type: 'goToMeeting' }) : setArmed(true))}
            onBlur={() => setArmed(false)}
            title={t.goTitle}
          >
            {armed ? t.goArmed : t.go}
          </button>
        </div>
      </header>

      <nav class="dock" aria-label={t.apps}>
        {VIEWS.map((id) => (
          <button
            type="button"
            key={id}
            class={cls('dock-btn', { active: view === id })}
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            <Icon id={id} />
            <span>{t.view[id]}</span>
            {id === 'ledger' ? (
              <span class="badge badge--ledger">
                {stamped}/{clauseCount(story)}
              </span>
            ) : (
              unread(id) > 0 && <span class="badge">{unread(id)}</span>
            )}
          </button>
        ))}
        <div class="dock-foot">
          <span>{clock(RULES.nightMinutes)}</span>
          <span>{t.room}</span>
          <span>Ellis Crane</span>
        </div>
      </nav>

      <main class="window">
        <div class="window-bar">
          <span>{t.view[view]}</span>
          <span class="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>
        {app === null ? (
          <Ledger state={state} dispatch={dispatch} />
        ) : (
          <div class="docs">
            <ul class="doclist">
              {docs.map((doc) => {
                const opened = state.opened.includes(doc.id);
                const locked = doc.locked !== undefined && !state.unlocked.includes(doc.id);
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      class={cls('doc-item', { active: current?.id === doc.id, unread: !opened, locked })}
                      onClick={() => select(app, doc.id)}
                    >
                      <span class="doc-from">
                        {doc.from}
                        {doc.status?.startsWith(t.onlinePrefix) && <i class="online-dot" aria-label={t.online} />}
                      </span>
                      <span class="doc-title">
                        {locked && <span aria-label={t.locked}>🔒︎ </span>}
                        {doc.title}
                      </span>
                      <span class="doc-meta">
                        {opened ? openedMeta(doc, t) : locked ? t.lockedMeta : t.unread(openCost)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <section class="reader" aria-live="polite">
              {!current && <p class="reader-empty">{t.emptyHint[app]}</p>}
              {current &&
                (current.locked && !state.unlocked.includes(current.id) ? (
                  <LockedView doc={current} onUnlock={(password) => unlock(current.id, password)} />
                ) : (
                  <DocView doc={current} state={state} band={band} dispatch={dispatch} />
                ))}
            </section>
          </div>
        )}
      </main>

      <Reflection band={band} />
    </div>
  );
}
