import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { ambienceFor, cuesFor, SILENT } from '../audio/cues';
import { createSound } from '../audio/synth';
import { dreadBand } from '../engine/select';
import { createRun, step } from '../engine/step';
import type { Action, GameEvent, GameState, StepResult } from '../engine/types';
import { Desktop } from './Desktop';
import { Ending } from './Ending';
import { describe, type Toast } from './feedback';
import { HTML_LANG, LocaleContext, localeFor } from './i18n';
import { useReducedMotion } from './kit';
import { Meeting } from './Meeting';
import { loadMemory, loadSettings, rememberEnding, saveMemory, saveSettings, type Memory, type Settings } from './storage';
import { Title } from './Title';
import { YourLedger } from './YourLedger';

const TOAST_MS = 4200;

type Screen = 'title' | 'run' | 'yourLedger';

export function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [memory, setMemory] = useState<Memory>(loadMemory);
  const [screen, setScreen] = useState<Screen>('title');
  const [ledgerBack, setLedgerBack] = useState<'title' | 'run'>('title');
  const [game, setGame] = useState<GameState>(() => createRun(memory));
  const [lastEvents, setLastEvents] = useState<readonly GameEvent[]>([]);
  const [toasts, setToasts] = useState<readonly Toast[]>([]);
  const [sound] = useState(createSound);
  const gameRef = useRef(game);
  const nextToast = useRef(1);
  const reducedMotion = useReducedMotion();
  const locale = localeFor(settings.lang);
  const { story, t } = locale;

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale.lang];
    document.title = t.docTitle;
  }, [locale.lang, t]);

  useEffect(() => {
    const root = document.documentElement;
    const playing = screen === 'run';
    root.dataset.dread = playing ? dreadBand(game.dread) : 'calm';
    root.dataset.effects = settings.reduceEffects || reducedMotion ? 'reduced' : 'full';
    root.dataset.lights = playing && game.minute >= 30 ? 'dim' : 'on';
    root.dataset.phase = screen === 'yourLedger' ? 'ledger' : playing ? game.phase : 'title';
  }, [screen, game.dread, game.minute, game.phase, settings.reduceEffects, reducedMotion]);

  useEffect(() => sound.setEnabled(settings.sound), [sound, settings.sound]);
  useEffect(() => {
    sound.setAmbience(screen === 'run' ? ambienceFor(game.dread, game.phase) : SILENT);
  }, [sound, screen, game.dread, game.phase]);
  useEffect(() => () => sound.dispose(), [sound]);

  const showToasts = useCallback((events: readonly GameEvent[]) => {
    // A new scene starts clean, so ledger notices do not cover the meeting.
    const newScene = events.some((e) => e.type === 'meetingStarted' || e.type === 'ended');
    const fresh: Toast[] = [];
    for (const event of events) {
      const toast = describe(event, locale);
      if (toast) fresh.push({ ...toast, id: nextToast.current++ });
    }
    if (fresh.length === 0) {
      // Going in early makes no notice of its own, but the old ones must still go.
      if (newScene) setToasts([]);
      return;
    }
    setToasts((current) => (newScene ? fresh : [...current, ...fresh]).slice(-3));
    const ids = new Set(fresh.map((t) => t.id));
    setTimeout(() => setToasts((current) => current.filter((t) => !ids.has(t.id))), TOAST_MS);
  }, [locale]);

  const dispatch = useCallback(
    (action: Action): StepResult => {
      const result = step(story, gameRef.current, action);
      gameRef.current = result.state;
      setGame(result.state);
      setLastEvents(result.events);
      showToasts(result.events);
      for (const cue of cuesFor(story, result.events)) sound.play(cue);
      for (const event of result.events) {
        if (event.type !== 'ended') continue;
        setMemory((current) => {
          const next = rememberEnding(current, event.ending);
          saveMemory(next);
          return next;
        });
      }
      return result;
    },
    [showToasts, sound, story],
  );

  const startRun = useCallback(() => {
    // A click: the browser lets audio start now (R10.4).
    sound.unlock();
    const run = createRun(memory);
    gameRef.current = run;
    setGame(run);
    setLastEvents([]);
    setToasts([]);
    setScreen('run');
  }, [memory, sound]);

  const changeSettings = useCallback(
    (next: Settings) => {
      if (next.sound) sound.unlock();
      setSettings(next);
      saveSettings(next);
    },
    [sound],
  );

  const toggleSound = useCallback(
    () => changeSettings({ ...settings, sound: !settings.sound }),
    [changeSettings, settings],
  );

  const openYourLedger = useCallback((from: 'title' | 'run') => {
    setLedgerBack(from);
    setToasts([]);
    setScreen('yourLedger');
  }, []);

  return (
    <LocaleContext.Provider value={locale}>
      <div class="shell">
        {screen === 'title' && (
          <Title
            memory={memory}
            settings={settings}
            onStart={startRun}
            onSettings={changeSettings}
            onYourLedger={() => openYourLedger('title')}
          />
        )}
        {screen === 'run' && game.phase === 'investigate' && (
          <Desktop state={game} dispatch={dispatch} sound={settings.sound} onToggleSound={toggleSound} />
        )}
        {screen === 'run' && (game.phase === 'meeting' || game.phase === 'final') && (
          <Meeting
            state={game}
            lastEvents={lastEvents}
            dispatch={dispatch}
            sound={settings.sound}
            onToggleSound={toggleSound}
          />
        )}
        {screen === 'run' && game.phase === 'ending' && (
          <Ending
            state={game}
            memory={memory}
            onAgain={startRun}
            onTitle={() => setScreen('title')}
            onYourLedger={() => openYourLedger('run')}
          />
        )}
        {screen === 'yourLedger' && <YourLedger onBack={() => setScreen(ledgerBack)} />}

        <div class="toasts" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} class={`toast toast--${toast.tone}`}>
              {toast.title && <b>{toast.title}</b>}
              <span>{toast.text}</span>
            </div>
          ))}
        </div>

        <div class="fx" aria-hidden="true">
          <div class="fx-vignette" />
          <div class="fx-scan" />
          <div class="fx-noise" />
        </div>
        <p class="small-screen">{t.smallScreen}</p>
      </div>
    </LocaleContext.Provider>
  );
}
