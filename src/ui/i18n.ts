import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import { story as storyEn } from '../content/story';
import { story as storyZh } from '../content/story.zh';
import { clockText } from '../engine/select';
import type { Story } from '../engine/types';
import type { Lang } from '../lang';
import { STRINGS, type Strings } from './strings';

/** What every screen needs to speak one language (R11). */
export interface Locale {
  readonly lang: Lang;
  readonly story: Story;
  readonly t: Strings;
  /** Clock text for a minute of the night: "11:42 PM" in English, "23:42" in Chinese. */
  readonly clock: (minute: number) => string;
}

/** The night starts at 23:00; minute 60 is midnight, "00:00". */
export function clock24(minute: number): string {
  const total = 23 * 60 + minute;
  const hours = Math.floor(total / 60) % 24;
  return `${String(hours).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

const LOCALES: Readonly<Record<Lang, Locale>> = {
  en: { lang: 'en', story: storyEn, t: STRINGS.en, clock: clockText },
  zh: { lang: 'zh', story: storyZh, t: STRINGS.zh, clock: clock24 },
};

export const localeFor = (lang: Lang): Locale => LOCALES[lang];

/** The value of `<html lang>` per language. */
export const HTML_LANG: Readonly<Record<Lang, string>> = { en: 'en', zh: 'zh-CN' };

export const LocaleContext = createContext<Locale>(LOCALES.en);

export const useLocale = (): Locale => useContext(LocaleContext);
