import { toLang, type Lang } from '../lang';

/** The only thing PROMISE.EXE stores, and only in local storage (R1.2). */
export interface Settings {
  readonly sound: boolean;
  readonly reduceEffects: boolean;
  readonly lang: Lang;
}

const SETTINGS_KEY = 'promise-exe:settings';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the game still runs, it just forgets.
  }
}

/** `?lang=zh` or `?lang=en` in the address picks the language on load (R1.2). */
export function langFromAddress(search: string): Lang | null {
  return toLang(new URLSearchParams(search).get('lang'));
}

export function loadSettings(): Settings {
  const raw = read(SETTINGS_KEY);
  const stored: Settings = {
    sound: isRecord(raw) && typeof raw.sound === 'boolean' ? raw.sound : true,
    reduceEffects: isRecord(raw) && typeof raw.reduceEffects === 'boolean' ? raw.reduceEffects : false,
    lang: (isRecord(raw) ? toLang(raw.lang) : null) ?? 'en',
  };
  const fromAddress = typeof location === 'undefined' ? null : langFromAddress(location.search);
  if (fromAddress === null || fromAddress === stored.lang) return stored;
  const settings = { ...stored, lang: fromAddress };
  saveSettings(settings);
  return settings;
}

export const saveSettings = (settings: Settings): void => write(SETTINGS_KEY, settings);
