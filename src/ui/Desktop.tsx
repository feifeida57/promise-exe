import { useState } from 'preact/hooks';
import { story } from '../content/story';
import { RULES } from '../engine/rules';
import { clauseCount, clockText, dreadBand } from '../engine/select';
import type { Action, AppId, GameState, StepResult } from '../engine/types';
import { Reflection } from './Crane';
import { DocView, LockedView, openedMeta } from './DocView';
import { cls, DreadMeter, Icon, SoundToggle, type ViewId } from './kit';
import { Ledger } from './Ledger';

const VIEWS: readonly { id: ViewId; label: string }[] = [
  { id: 'mail', label: 'Mail' },
  { id: 'chat', label: 'Chat' },
  { id: 'files', label: 'Files' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'ledger', label: 'Ledger' },
];

const EMPTY_HINT: Readonly<Record<AppId, string>> = {
  mail: 'Pick a message. Reading something new costs time.',
  chat: 'Pick a conversation. Some of them are still typing.',
  files: 'Pick a file. One of them is locked.',
  calendar: 'Pick an event.',
};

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
          Hollowmere Workplace OS
        </div>
        <div class="clock" aria-label={`Time ${clockText(state.minute)}, ${minutesLeft} minutes to midnight`}>
          {clockText(state.minute)}
          <small>{minutesLeft} min to midnight</small>
        </div>
        <DreadMeter dread={state.dread} />
        <div class="topbar-actions">
          <SoundToggle on={sound} onToggle={onToggleSound} />
          <button
            type="button"
            class="btn ghost"
            disabled={state.breaths >= RULES.maxBreaths}
            onClick={() => dispatch({ type: 'breathe' })}
            title={`Lowers dread by ${RULES.breatheRelief}. Costs ${RULES.breatheMinutes} minutes.`}
          >
            Breathe ({RULES.maxBreaths - state.breaths})
          </button>
          <button
            type="button"
            class={cls('btn', { danger: armed })}
            onClick={() => (armed ? dispatch({ type: 'goToMeeting' }) : setArmed(true))}
            onBlur={() => setArmed(false)}
            title="The meeting starts at once. Only stamped clauses become cards."
          >
            {armed ? 'Go now? Click again' : 'Go to Room 13B'}
          </button>
        </div>
      </header>

      <nav class="dock" aria-label="Apps">
        {VIEWS.map((v) => (
          <button
            type="button"
            key={v.id}
            class={cls('dock-btn', { active: view === v.id })}
            aria-pressed={view === v.id}
            onClick={() => setView(v.id)}
          >
            <Icon id={v.id} />
            <span>{v.label}</span>
            {v.id === 'ledger' ? (
              <span class="badge badge--ledger">
                {stamped}/{clauseCount(story)}
              </span>
            ) : (
              unread(v.id) > 0 && <span class="badge">{unread(v.id)}</span>
            )}
          </button>
        ))}
        <div class="dock-foot">
          <span>12:00 AM</span>
          <span>Room 13B</span>
          <span>Ellis Crane</span>
        </div>
      </nav>

      <main class="window">
        <div class="window-bar">
          <span>{VIEWS.find((v) => v.id === view)?.label}</span>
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
                        {doc.status?.startsWith('Online') && <i class="online-dot" aria-label="online" />}
                      </span>
                      <span class="doc-title">
                        {locked && <span aria-label="locked">🔒︎ </span>}
                        {doc.title}
                      </span>
                      <span class="doc-meta">
                        {opened ? openedMeta(doc) : locked ? 'Locked' : `Unread · ${openCost} min`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <section class="reader" aria-live="polite">
              {!current && <p class="reader-empty">{EMPTY_HINT[app]}</p>}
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
