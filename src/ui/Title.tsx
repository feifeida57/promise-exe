import { useState } from 'preact/hooks';
import { LANGS } from '../lang';
import { HTML_LANG, useLocale } from './i18n';
import type { Memory, Settings } from './storage';
import { LANG_NAME } from './strings';

interface Props {
  memory: Memory;
  settings: Settings;
  onStart: () => void;
  onSettings: (settings: Settings) => void;
  onYourLedger: () => void;
}

export function Title({ memory, settings, onStart, onSettings, onYourLedger }: Props) {
  const [help, setHelp] = useState(false);
  const { story, t } = useLocale();
  return (
    <div class="title-screen">
      <div class="title-card">
        <p class="title-kicker">{t.titleKicker}</p>
        <h1 class="title-logo glitch-text" data-text="PROMISE.EXE">
          PROMISE.EXE
        </h1>
        <p class="tagline">{t.tagline}</p>
        <div class="title-actions">
          <button type="button" class="btn primary big" onClick={onStart}>
            {memory.night > 1 ? t.beginNight(memory.night) : t.beginShift}
          </button>
          <button type="button" class="btn ghost" aria-expanded={help} onClick={() => setHelp(!help)}>
            {t.howToPlay}
          </button>
          {memory.found.length > 0 && (
            <button type="button" class="btn ghost" onClick={onYourLedger}>
              {t.yourLedger}
            </button>
          )}
        </div>
        {help && (
          <ol class="howto">
            {t.howTo.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        )}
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
          {/* R11.1, R11.6: the language changes here only, so one run never mixes languages. */}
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
        {memory.found.length > 0 && <p class="found">{t.endingsFoundTitle(memory.found.length, story.endings.length)}</p>}
      </div>
    </div>
  );
}
