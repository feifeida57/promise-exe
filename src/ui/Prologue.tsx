import { useEffect, useState } from 'preact/hooks';
import { useLocale } from './i18n';
import { IMAGES } from './images';
import { SLIDE_MS } from './scene';

/** R2.1: the photo slides, about five seconds each, with Skip (focused, so Enter skips). */
export function Prologue({ onDone }: { onDone: () => void }) {
  const { chapter, t } = useLocale();
  const [index, setIndex] = useState(0);
  const slide = chapter.prologue[index];

  useEffect(() => {
    const timer = setTimeout(() => {
      if (index + 1 < chapter.prologue.length) setIndex(index + 1);
      else onDone();
    }, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, chapter.prologue.length, onDone]);

  useEffect(() => {
    if (!slide) onDone();
  }, [slide, onDone]);

  if (!slide) return null;
  const next = () => (index + 1 < chapter.prologue.length ? setIndex(index + 1) : onDone());

  return (
    <main class="prologue" aria-label={t.prologue}>
      <img key={slide.image} class="prologue-photo" src={IMAGES[slide.image]} alt="" onClick={next} />
      <p key={`c${index}`} class="prologue-caption" aria-live="polite">
        {slide.caption}
      </p>
      <div class="prologue-bar">
        <span class="prologue-dots" aria-hidden="true">
          {chapter.prologue.map((s, i) => (
            <i key={s.image} class={i === index ? 'on' : ''} />
          ))}
        </span>
        <button type="button" class="btn ghost" onClick={next}>
          {t.next}
        </button>
        <button type="button" class="btn primary" autoFocus onClick={onDone}>
          {t.skip} ⏎
        </button>
      </div>
    </main>
  );
}

/** R2.2: who you must be, who you must scam, and the two goals. */
export function Intro({ onStart }: { onStart: () => void }) {
  const { chapter, t } = useLocale();
  return (
    <main class="intro">
      <div class="intro-card">
        <h1 class="intro-title">{chapter.title}</h1>
        <div class="intro-people">
          <section class="person">
            <img src={IMAGES.ava} alt="" />
            <div>
              <p class="label">{t.youAre}</p>
              <h2>{chapter.persona.name}</h2>
              <p>{chapter.persona.blurb}</p>
            </div>
          </section>
          <section class="person">
            <img src={IMAGES.mark} alt="" />
            <div>
              <p class="label">{t.target}</p>
              <h2>{chapter.target.name}</h2>
              <p>{chapter.target.blurb}</p>
              <p class="muted">{chapter.target.place}</p>
            </div>
          </section>
        </div>
        <div class="goals">
          <p class="goal goal--boss">
            <span class="label">{t.bossGoal}</span>
            {chapter.goals.boss}
          </p>
          <p class="goal goal--you">
            <span class="label">{t.yourGoal}</span>
            {chapter.goals.you}
          </p>
        </div>
        <ol class="howto">
          {t.howTo.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <button type="button" class="btn primary big" autoFocus onClick={onStart}>
          {t.sitDown}
        </button>
      </div>
    </main>
  );
}
