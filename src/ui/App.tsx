import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { story } from '../content/story';
import { dreadBand } from '../engine/select';
import { createRun, step } from '../engine/step';
import type { Action, GameEvent, GameState, StepResult } from '../engine/types';
import { Desktop } from './Desktop';
import { Ending } from './Ending';
import { describe, type Toast } from './feedback';
import { useReducedMotion } from './kit';
import { Meeting } from './Meeting';
import { loadMemory, loadSettings, rememberEnding, saveMemory, saveSettings, type Memory, type Settings } from './storage';
import { Title } from './Title';

const TOAST_MS = 4200;

export function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [memory, setMemory] = useState<Memory>(loadMemory);
  const [screen, setScreen] = useState<'title' | 'run'>('title');
  const [game, setGame] = useState<GameState>(() => createRun(memory));
  const [lastEvents, setLastEvents] = useState<readonly GameEvent[]>([]);
  const [toasts, setToasts] = useState<readonly Toast[]>([]);
  const gameRef = useRef(game);
  const nextToast = useRef(1);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.dread = screen === 'run' ? dreadBand(game.dread) : 'calm';
    root.dataset.effects = settings.reduceEffects || reducedMotion ? 'reduced' : 'full';
    root.dataset.lights = screen === 'run' && game.minute >= 30 ? 'dim' : 'on';
    root.dataset.phase = screen === 'run' ? game.phase : 'title';
  }, [screen, game.dread, game.minute, game.phase, settings.reduceEffects, reducedMotion]);

  const showToasts = useCallback((events: readonly GameEvent[]) => {
    const fresh: Toast[] = [];
    for (const event of events) {
      const toast = describe(event);
      if (toast) fresh.push({ ...toast, id: nextToast.current++ });
    }
    if (fresh.length === 0) return;
    // A new scene starts clean, so ledger notices do not cover the meeting.
    const newScene = events.some((e) => e.type === 'meetingStarted' || e.type === 'ended');
    setToasts((current) => (newScene ? fresh : [...current, ...fresh]).slice(-3));
    const ids = new Set(fresh.map((t) => t.id));
    setTimeout(() => setToasts((current) => current.filter((t) => !ids.has(t.id))), TOAST_MS);
  }, []);

  const dispatch = useCallback(
    (action: Action): StepResult => {
      const result = step(story, gameRef.current, action);
      gameRef.current = result.state;
      setGame(result.state);
      setLastEvents(result.events);
      showToasts(result.events);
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
    [showToasts],
  );

  const startRun = useCallback(() => {
    const run = createRun(memory);
    gameRef.current = run;
    setGame(run);
    setLastEvents([]);
    setToasts([]);
    setScreen('run');
  }, [memory]);

  const changeSettings = useCallback((next: Settings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  return (
    <div class="shell">
      {screen === 'title' && (
        <Title memory={memory} settings={settings} onStart={startRun} onSettings={changeSettings} />
      )}
      {screen === 'run' && game.phase === 'investigate' && <Desktop state={game} dispatch={dispatch} />}
      {screen === 'run' && (game.phase === 'meeting' || game.phase === 'final') && (
        <Meeting state={game} lastEvents={lastEvents} dispatch={dispatch} />
      )}
      {screen === 'run' && game.phase === 'ending' && (
        <Ending state={game} memory={memory} onAgain={startRun} onTitle={() => setScreen('title')} />
      )}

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
      <p class="small-screen">PROMISE.EXE is built for a desktop browser, 1280×720 or larger.</p>
    </div>
  );
}
