import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { ambienceFor, cuesFor, SILENT } from '../audio/cues';
import { createSound } from '../audio/synth';
import { band } from '../chapter/select';
import { createChapterRun, step } from '../chapter/step';
import type { ChapterAction, ChapterResult, ChapterState } from '../chapter/types';
import { Checker } from './Checker';
import { Desk } from './Desk';
import { Debrief, Ending } from './Ending';
import { HTML_LANG, LocaleContext, localeFor } from './i18n';
import { useReducedMotion } from './kit';
import { Intro, Prologue } from './Prologue';
import { loadSettings, saveSettings, type Settings } from './storage';
import { Title } from './Title';

type Screen = 'title' | 'prologue' | 'intro' | 'desk' | 'ending' | 'debrief' | 'checker';

export function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [screen, setScreen] = useState<Screen>('title');
  const [checkerBack, setCheckerBack] = useState<'title' | 'debrief'>('title');
  const [run, setRun] = useState<ChapterState>(createChapterRun);
  const [sound] = useState(createSound);
  const runRef = useRef(run);
  const systemReduced = useReducedMotion();
  const reduced = settings.reduceEffects || systemReduced;
  const locale = localeFor(settings.lang);
  const { chapter, t } = locale;

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale.lang];
    document.title = t.docTitle;
  }, [locale.lang, t]);

  // R4.3: the light follows the supervisor's suspicion, at the desk only.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.dread = screen === 'desk' ? band(run.suspicion) : 'calm';
    root.dataset.effects = reduced ? 'reduced' : 'full';
    root.dataset.screen = screen;
  }, [screen, run.suspicion, reduced]);

  useEffect(() => sound.setEnabled(settings.sound), [sound, settings.sound]);
  useEffect(() => {
    sound.setAmbience(screen === 'desk' ? ambienceFor(run.suspicion, run.phase) : SILENT);
  }, [sound, screen, run.suspicion, run.phase]);
  useEffect(() => () => sound.dispose(), [sound]);

  const act = useCallback(
    (action: ChapterAction): ChapterResult => {
      const result = step(chapter, runRef.current, action);
      runRef.current = result.state;
      setRun(result.state);
      // Mark's next messages wait behind the day card, so the desk plays their ping when they show.
      for (const cue of cuesFor(result.events)) if (cue !== 'message') sound.play(cue);
      return result;
    },
    [chapter, sound],
  );

  const fresh = useCallback(() => {
    const next = createChapterRun();
    runRef.current = next;
    setRun(next);
  }, []);

  const play = useCallback(() => {
    // A click: the browser lets audio start now (R8.2).
    sound.unlock();
    fresh();
    setScreen('prologue');
  }, [sound, fresh]);

  const again = useCallback(() => {
    sound.unlock();
    fresh();
    setScreen('intro');
  }, [sound, fresh]);

  const sitDown = useCallback(() => {
    sound.unlock();
    act({ type: 'begin' });
    setScreen('desk');
  }, [sound, act]);

  const toIntro = useCallback(() => setScreen('intro'), []);
  const toEnding = useCallback(() => setScreen('ending'), []);

  const changeSettings = useCallback(
    (next: Settings) => {
      if (next.sound) sound.unlock();
      setSettings(next);
      saveSettings(next);
    },
    [sound],
  );

  const openChecker = (from: 'title' | 'debrief') => {
    setCheckerBack(from);
    setScreen('checker');
  };

  return (
    <LocaleContext.Provider value={locale}>
      <div class="shell">
        {screen === 'title' && (
          <Title settings={settings} onPlay={play} onCheck={() => openChecker('title')} onSettings={changeSettings} />
        )}
        {screen === 'prologue' && <Prologue onDone={toIntro} />}
        {screen === 'intro' && <Intro onStart={sitDown} />}
        {screen === 'desk' && (
          <Desk
            state={run}
            act={act}
            sound={sound}
            soundOn={settings.sound}
            reduced={reduced}
            onToggleSound={() => changeSettings({ ...settings, sound: !settings.sound })}
            onFinished={toEnding}
          />
        )}
        {screen === 'ending' && <Ending state={run} onContinue={() => setScreen('debrief')} />}
        {screen === 'debrief' && (
          <Debrief state={run} onAgain={again} onCheck={() => openChecker('debrief')} onTitle={() => setScreen('title')} />
        )}
        {screen === 'checker' && <Checker onBack={() => setScreen(checkerBack)} />}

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
