import { Fragment } from 'preact';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { footstepLevel } from '../audio/cues';
import type { SoundEngine } from '../audio/synth';
import { RULES } from '../chapter/rules';
import { suspicionChange, watchAt } from '../chapter/select';
import type { ChapterAction, ChapterResult, ChapterState, ChoiceKind, LogEntry, Step, Watch } from '../chapter/types';
import { useLocale } from './i18n';
import { IMAGES, nohMask } from './images';
import { cls, Meter, signed, SoundToggle } from './kit';
import {
  AFTER_MS,
  CCTV_DESK41,
  CUT_BEHIND_MS,
  CUT_WALK_MS,
  DAY_CARD_MS,
  ENDING_HOLD_MS,
  FACE_SWAP_STEP,
  FOOTSTEP_GAP_MS,
  GLITCH_MS,
  rectStyle,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  SCREEN_RECT,
  SHADOW_OPACITY,
} from './scene';
import { money } from './strings';

interface Props {
  state: ChapterState;
  act: (action: ChapterAction) => ChapterResult;
  sound: SoundEngine;
  soundOn: boolean;
  reduced: boolean;
  onToggleSound: () => void;
  /** The last answer has been read: show the ending. */
  onFinished: () => void;
}

/** card: the day card is up. live: the clock runs. after: reading Mark's reply. */
type Stage = 'card' | 'live' | 'after';
type Cut = 'walk' | 'behind';

const KINDS: readonly ChoiceKind[] = ['follow', 'hint', 'warn'];
/** The clock ticks at 3, 2 and 1 seconds left (R8.1). */
const TICKS: readonly number[] = [3000, 2000, 1000].map((left) => RULES.answerMs - left);
const RING = 2 * Math.PI * 15;

/** The stage is the 1280×720 photo, scaled to cover (desk) or fit (CCTV) the window. */
function useFit(): { cover: number; contain: number } {
  const measure = () => {
    const w = typeof innerWidth === 'number' ? innerWidth : SCENE_WIDTH;
    const h = typeof innerHeight === 'number' ? innerHeight : SCENE_HEIGHT;
    return { cover: Math.max(w / SCENE_WIDTH, h / SCENE_HEIGHT), contain: Math.min(w / SCENE_WIDTH, h / SCENE_HEIGHT) };
  };
  const [fit, setFit] = useState(measure);
  useEffect(() => {
    const onResize = () => setFit(measure());
    addEventListener('resize', onResize);
    return () => removeEventListener('resize', onResize);
  }, []);
  return fit;
}

/** R3, R4: desk 41. The engine decides; this screen keeps the clock and shows where he is. */
export function Desk({ state, act, sound, soundOn, reduced, onToggleSound, onFinished }: Props) {
  const { chapter } = useLocale();
  const fit = useFit();
  const [shown, setShown] = useState(state.step);
  const [stage, setStage] = useState<Stage>('card');
  const [cut, setCut] = useState<Cut | null>(null);
  const [glitch, setGlitch] = useState(false);
  const [ms, setMs] = useState(0);
  const [watch, setWatch] = useState<Watch>('far');
  const elapsed = useRef(0);
  const watchRef = useRef<Watch>('far');
  const lastFoot = useRef(Number.NEGATIVE_INFINITY);
  const step = chapter.steps[shown];
  const ended = state.phase === 'ending';

  /** He changed place: a CCTV cut-in when he starts toward you or arrives behind you (R4.2). */
  const moveTo = useCallback(
    (next: Watch) => {
      const prev = watchRef.current;
      if (next === prev) return;
      watchRef.current = next;
      setWatch(next);
      const kind: Cut | null = next === 'behind' ? 'behind' : prev === 'far' && next === 'near' ? 'walk' : null;
      if (kind && !reduced) {
        sound.play('static');
        setCut(kind);
      }
    },
    [reduced, sound],
  );

  const resolve = useCallback((result: ChapterResult) => {
    if (result.events.some((e) => e.type === 'rejected')) return;
    setStage('after');
    const swapped = result.events.some(
      (e) => e.type === 'sent' && e.choice === 'hint' && chapter.steps[e.step]?.id === FACE_SWAP_STEP,
    );
    if (swapped) setGlitch(true);
  }, [chapter]);

  const answer = useCallback(
    (kind: ChoiceKind) => {
      if (stage !== 'live' || cut || !step) return;
      resolve(act({ type: 'answer', choice: kind, elapsedMs: Math.round(elapsed.current) }));
    },
    [stage, cut, step, act, resolve],
  );

  // The day card, then the clock starts.
  useEffect(() => {
    if (stage !== 'card' || !step) return;
    elapsed.current = 0;
    lastFoot.current = Number.NEGATIVE_INFINITY;
    setMs(0);
    const timer = setTimeout(() => {
      if (step.incoming.length > 0) sound.play('message');
      moveTo(watchAt(step, 0));
      setStage('live');
    }, DAY_CARD_MS);
    return () => clearTimeout(timer);
  }, [stage, step, sound, moveTo]);

  // The answer clock. It stands still under the day card and the cut-ins; a hidden tab pauses it too,
  // because one frame never adds more than 100 ms.
  useEffect(() => {
    if (stage !== 'live' || cut || !step) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const before = elapsed.current;
      const after = Math.min(RULES.answerMs, before + Math.min(100, Math.max(0, now - last)));
      last = now;
      elapsed.current = after;
      for (const at of TICKS) if (before < at && after >= at) sound.play('tick');
      const level = footstepLevel(step, after);
      if (level !== null && after - lastFoot.current >= FOOTSTEP_GAP_MS) {
        lastFoot.current = after;
        sound.footstep(level);
      }
      setMs(Math.floor(after / 100) * 100);
      if (after >= RULES.answerMs) {
        resolve(act({ type: 'timeout' }));
        return;
      }
      moveTo(watchAt(step, after));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [stage, cut, step, sound, act, resolve, moveTo]);

  useEffect(() => {
    if (!cut) return;
    const timer = setTimeout(() => setCut(null), cut === 'behind' ? CUT_BEHIND_MS : CUT_WALK_MS);
    return () => clearTimeout(timer);
  }, [cut]);

  useEffect(() => {
    if (!glitch) return;
    const timer = setTimeout(() => setGlitch(false), GLITCH_MS);
    return () => clearTimeout(timer);
  }, [glitch]);

  // Mark's reply has been read: the next day, or the ending.
  useEffect(() => {
    if (stage !== 'after') return;
    const timer = setTimeout(
      () => {
        if (ended) {
          onFinished();
          return;
        }
        setShown(state.step);
        setStage('card');
      },
      ended ? ENDING_HOLD_MS : AFTER_MS,
    );
    return () => clearTimeout(timer);
  }, [stage, ended, state.step, onFinished]);

  // R10.2: the choices on 1, 2 and 3.
  const answerRef = useRef(answer);
  answerRef.current = answer;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const kind = KINDS[Number(e.key) - 1];
      if (kind) {
        e.preventDefault();
        answerRef.current(kind);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  if (!step) return null;
  const live = stage === 'live' && !cut;

  return (
    <main class="desk">
      <div class="stage" style={{ transform: `translate(-50%, -50%) scale(${fit.cover})` }}>
        <img class="stage-photo" src={IMAGES.desk} alt="" />
        <div class="room-mood" aria-hidden="true" />
        <Shadow watch={watch} />
        <div class="screen" style={rectStyle(SCREEN_RECT)}>
          <Workstation
            state={state}
            step={step}
            shown={shown}
            ms={ms}
            watch={watch}
            live={live}
            waiting={stage === 'live' && step.incoming.length > 0}
            onAnswer={answer}
          />
          <Reflection on={watch === 'behind'} />
          {glitch && <FaceGlitch />}
          {stage === 'card' && <DayCard step={step} />}
        </div>
      </div>
      {cut && <Cctv kind={cut} step={step} ms={ms} scale={fit.contain} />}
      <div class="desk-corner">
        <SoundToggle on={soundOn} onToggle={onToggleSound} />
      </div>
    </main>
  );
}

interface WorkstationProps {
  state: ChapterState;
  step: Step;
  shown: number;
  ms: number;
  watch: Watch;
  live: boolean;
  waiting: boolean;
  onAnswer: (kind: ChoiceKind) => void;
}

/** The screen in front of you, as in the approved style B mock-up. */
function Workstation({ state, step, shown, ms, watch, live, waiting, onAnswer }: WorkstationProps) {
  const { chapter, t } = useLocale();
  const left = Math.max(0, RULES.answerMs - ms);
  const seconds = Math.ceil(left / 1000);
  const visible = state.log.filter((entry) => entry.step <= shown);
  // The footer names only the newest red flag; older ones shrink to their number, so all eight fit.
  const newest = state.flags[state.flags.length - 1];
  return (
    <div class="ws">
      <header class="ws-top">
        <span class="brand">{t.system}</span>
        <span>{t.seat}</span>
        <span class="app">
          <img src={nohMask} alt="" />
          {t.faceSwap}
        </span>
        <span class="when">{step.when}</span>
        <span>
          {t.quota} <b>{money(state.taken)}</b> / {money(RULES.quota)}
        </span>
        <Meter label={t.suspicion} value={state.suspicion} tone="red" />
        <span class={cls('rec', { 'rec--on': watch === 'behind' })}>● {t.monitoring}</span>
      </header>
      <div class="ws-body">
        <section class="chat" aria-label={t.chatLog}>
          <div class="chat-head">
            <img class="avatar" src={IMAGES.mark} alt="" />
            <div>
              <b>{chapter.target.name}</b>
              <small>
                {chapter.target.place} · {t.online}
              </small>
            </div>
            <span class="doubt">
              <Meter label={t.doubt} value={state.doubt} tone="blue" />
            </span>
          </div>
          <ChatLog entries={visible} waiting={waiting} />
          {waiting && <p class="wait">{t.waiting}</p>}
        </section>
        <section class="script">
          <p class="label">{t.scriptLabel(step.day)}</p>
          <h2>{step.title}</h2>
          <p class="order">{step.order}</p>
          <div class="timer" role="timer" aria-label={t.secondsLeft(seconds)}>
            <svg viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" stroke="#24282f" stroke-width="3.5" />
              <circle
                class={cls('ring', { 'ring--low': seconds <= 3 })}
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke-width="3.5"
                stroke-dasharray={RING}
                stroke-dashoffset={RING * (1 - left / RULES.answerMs)}
                transform="rotate(-90 18 18)"
                stroke-linecap="round"
              />
            </svg>
            <b>0:{String(seconds).padStart(2, '0')}</b>
            <small class={`watch watch--${watch}`} aria-live="polite">
              {t.watch[watch]}
            </small>
          </div>
          {step.choices.map((choice, i) => (
            <button
              type="button"
              key={choice.kind}
              class={`opt ${choice.kind}`}
              disabled={!live}
              aria-keyshortcuts={String(i + 1)}
              title={t.keyHint(i + 1)}
              onClick={() => onAnswer(choice.kind)}
            >
              <span class="k">
                <kbd>{i + 1}</kbd> {t.kind[choice.kind]}
              </span>
              <span class="t">{choice.text}</span>
              <span class="opt-fx">
                {t.kindEffect[choice.kind]} · {t.suspicionShort} {signed(suspicionChange(choice.suspicion, watch))} ·{' '}
                {t.doubtShort} {signed(choice.doubt)}
              </span>
            </button>
          ))}
        </section>
      </div>
      <footer class="flags" aria-label={t.flags}>
        <span>{t.flagCount(state.flags.length, chapter.flags.length)}</span>
        {chapter.flags.map((flag, i) =>
          !state.flags.includes(flag.id) ? (
            <span key={flag.id} class="flag locked" aria-label={t.lockedFlag}>
              ?
            </span>
          ) : flag.id === newest ? (
            <span key={flag.id} class="flag flag--new" title={flag.tip}>
              {flag.title}
            </span>
          ) : (
            <span key={flag.id} class="flag flag--seen" title={`${flag.title}: ${flag.tip}`} aria-label={flag.title}>
              {i + 1}
            </span>
          ),
        )}
        <span class="flags-goal">{chapter.goals.you}</span>
      </footer>
    </div>
  );
}

/**
 * The chat and the room, newest at the bottom. New lines are read out (aria-live).
 * The "waiting" line below the log shrinks it, so the log scrolls down again when it appears.
 */
function ChatLog({ entries, waiting }: { entries: readonly LogEntry[]; waiting: boolean }) {
  const { chapter, t } = useLocale();
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length, waiting]);
  return (
    <div class="msgs" ref={box} role="log" aria-live="polite" aria-label={t.chatLog}>
      {entries.map((entry, i) => {
        const day = chapter.steps[entry.step]?.day;
        const first = i === 0 || entries[i - 1]?.step !== entry.step;
        const { from, text, time } = entry.line;
        return (
          <Fragment key={i}>
            {first && day !== undefined && <p class="day-sep">{t.daySep(day)}</p>}
            {from === 'system' ? (
              <p class="room-line">{text}</p>
            ) : (
              <div class={`m m--${from}`}>
                {from === 'mark' && <img class="m-avatar" src={IMAGES.mark} alt="" />}
                <div class="m-body">
                  {from === 'boss' && <small class="m-who">{t.supervisor}</small>}
                  <span>{text}</span>
                  {time && <time>{time}</time>}
                </div>
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}

/** The supervisor's outline, standing, arms down, a baton in his right hand (from the style mock-up). */
function Man() {
  return (
    <>
      <path d="M164 236C150 244 128 250 104 256C82 262 64 270 56 290C50 304 48 330 47 360L44 460L358 460L354 360C353 330 351 302 345 286C337 266 318 257 296 252C274 247 254 242 244 232Z" />
      <path d="M200 84C226 84 244 98 247 122C249 140 247 160 242 178C238 196 230 212 222 224L220 244L180 244L178 224C170 212 162 196 158 178C153 160 151 140 153 122C156 98 174 84 200 84Z" />
      <rect x="346" y="300" width="13" height="150" rx="6" transform="rotate(-8 352 375)" />
    </>
  );
}

/** R4.1: his shadow on your desk: none far away, darker near, darkest right behind you. */
function Shadow({ watch }: { watch: Watch }) {
  return (
    <div class={`shadow shadow--${watch}`} style={{ opacity: SHADOW_OPACITY[watch] }} aria-hidden="true">
      <svg viewBox="0 0 400 460" preserveAspectRatio="xMidYMax meet">
        <Man />
      </svg>
    </div>
  );
}

/** R4.1: behind you, his blurred reflection darkens the screen glass (lighter over the choices). */
function Reflection({ on }: { on: boolean }) {
  return (
    <div class={cls('reflection', { 'reflection--on': on })} aria-hidden="true">
      <svg viewBox="0 0 400 460" preserveAspectRatio="xMidYMax meet">
        <Man />
      </svg>
    </div>
  );
}

/** A day starts: "Day 4 · 9:30 PM" and the room line. */
function DayCard({ step }: { step: Step }) {
  return (
    <div class="day-card" role="status">
      <h2>{step.when}</h2>
      {step.ambient && <p>{step.ambient.text}</p>}
    </div>
  );
}

/** d4 hint: the face-swap slips and the Noh mask flickers over Ava's face. */
function FaceGlitch() {
  const { t } = useLocale();
  return (
    <div class="face-glitch" aria-hidden="true">
      <small>● {t.videoCall}</small>
      <img class="face-ava" src={IMAGES.ava} alt="" />
      <img class="face-mask" src={nohMask} alt="" />
    </div>
  );
}

/** R4.2: the CCTV view of desk 41 (style C). Grayscale, grain, REC, a timestamp, a red box on you. */
function Cctv({ kind, step, ms, scale }: { kind: Cut; step: Step; ms: number; scale: number }) {
  const { t } = useLocale();
  const secs = String(Math.floor(ms / 1000)).padStart(2, '0');
  return (
    <div class="cctv" aria-hidden="true">
      <div class="cctv-frame" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <img src={kind === 'behind' ? IMAGES.cctvBehind : IMAGES.cctvWalk} alt="" />
        <div class="cctv-grain" />
        <p class="cctv-cam">{t.cctvCam}</p>
        <p class="cctv-rec">● {t.rec}</p>
        <p class="cctv-time">
          {step.when} · 00:00:{secs}
        </p>
        <div class="cctv-box" style={rectStyle(CCTV_DESK41)}>
          <span>{t.desk41}</span>
        </div>
      </div>
    </div>
  );
}
