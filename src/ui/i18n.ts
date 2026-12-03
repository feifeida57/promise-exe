import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Chapter } from '../chapter/types';
import { chapter as chapterEn } from '../content/ch1';
import { chapter as chapterZh } from '../content/ch1.zh';
import type { Lang } from '../lang';
import { STRINGS, type Strings } from './strings';

/** What every screen needs to speak one language (R9). */
export interface Locale {
  readonly lang: Lang;
  readonly chapter: Chapter;
  readonly t: Strings;
}

const LOCALES: Readonly<Record<Lang, Locale>> = {
  en: { lang: 'en', chapter: chapterEn, t: STRINGS.en },
  zh: { lang: 'zh', chapter: chapterZh, t: STRINGS.zh },
};

export const localeFor = (lang: Lang): Locale => LOCALES[lang];

/** The value of `<html lang>` per language. */
export const HTML_LANG: Readonly<Record<Lang, string>> = { en: 'en', zh: 'zh-CN' };

export const LocaleContext = createContext<Locale>(LOCALES.en);

export const useLocale = (): Locale => useContext(LocaleContext);
