import { LANGS } from '../lang';
import { HTML_LANG, useLocale } from './i18n';
import type { Settings } from './storage';
import { LANG_NAME } from './strings';

interface Props {
  settings: Settings;
  onPlay: () => void;
  onCheck: () => void;
  onSettings: (settings: Settings) => void;
}

/** R1: title, chapters, the checker, settings and the language switch. */
export function Title({ settings, onPlay, onCheck, onSettings }: Props) {
  const { chapter, t } = useLocale();
  return (
    <main class="title-screen">
      <div class="title-card">
        <p class="title-kicker">{t.kicker}</p>
        <h1 class="title-logo glitch-text" data-text="PROMISE.EXE">
          PROMISE.EXE
        </h1>
        <p class="tagline">{t.tagline}</p>

        <section class="chapter-list" aria-label={t.chapters}>
          <button type="button" class="chapter chapter--open" onClick={onPlay}>
            <span class="chapter-name">{chapter.title}</span>
            <span class="chapter-play">{t.play} ▸</span>
          </button>
          {chapter.teasers.map((teaser) => (
            <div key={teaser.id} class="chapter chapter--locked" aria-disabled="true">
              <span class="chapter-name">{teaser.title}</span>
              <span class="chapter-blurb">{teaser.blurb}</span>
              <span class="chapter-lock">🔒 {t.locked}</span>
            </div>
          ))}
        </section>

        <button type="button" class="btn checker-link" onClick={onCheck}>
          <b>{t.checkMessage}</b>
          <span>{t.checkMessageBlurb}</span>
        </button>

        <div class="toggles">
          <label class="toggle">
            <input
              type="checkbox"
              checked={settings.sound}
              onChange={(e) => onSettings({ ...settings, sound: e.currentTarget.checked })}
            />
            {t.sound}
          </label>
          <label class="toggle">
            <input
              type="checkbox"
              checked={settings.reduceEffects}
              onChange={(e) => onSettings({ ...settings, reduceEffects: e.currentTarget.checked })}
            />
            {t.reduceEffects}
          </label>
          {/* The language changes here only, so one run never mixes languages. */}
          <div class="toggle" role="group" aria-label={t.language}>
            {LANGS.map((lang) => (
              <button
                type="button"
                key={lang}
                lang={HTML_LANG[lang]}
                class={settings.lang === lang ? 'btn primary' : 'btn ghost'}
                aria-pressed={settings.lang === lang}
                onClick={() => onSettings({ ...settings, lang })}
              >
                {LANG_NAME[lang]}
              </button>
            ))}
          </div>
        </div>
        <p class="note">{t.contentNote}</p>
      </div>
    </main>
  );
}
