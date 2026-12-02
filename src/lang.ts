/** The game's languages (R11). English is the default and the contest language. */
export type Lang = 'en' | 'zh';

export const LANGS: readonly Lang[] = ['en', 'zh'];

/** Validates a value read from storage or the address bar. */
export const toLang = (value: unknown): Lang | null => LANGS.find((lang) => lang === value) ?? null;
