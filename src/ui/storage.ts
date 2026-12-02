import type { EndingId } from '../engine/types';
import { toLang, type Lang } from '../lang';

export interface Settings {
  readonly sound: boolean;
  readonly reduceEffects: boolean;
  readonly lang: Lang;
}

export interface Memory {
  readonly night: number;
  readonly lastEnding: EndingId | null;
  readonly found: readonly EndingId[];
}

const SETTINGS_KEY = 'promise-exe:settings';
const MEMORY_KEY = 'promise-exe:memory';
const ENDING_IDS: readonly EndingId[] = ['kept', 'exit', 'written', 'fulfilled'];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const toEnding = (value: unknown): EndingId | null => ENDING_IDS.find((id) => id === value) ?? null;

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

/** `?lang=zh` or `?lang=en` in the address picks the language on load (R11.2). */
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

export function loadMemory(): Memory {
  const raw = read(MEMORY_KEY);
  if (!isRecord(raw)) return { night: 1, lastEnding: null, found: [] };
  const night = typeof raw.night === 'number' && Number.isInteger(raw.night) && raw.night >= 1 ? raw.night : 1;
  const foundRaw = raw.found;
  const found = Array.isArray(foundRaw) ? ENDING_IDS.filter((id) => foundRaw.includes(id)) : [];
  return { night, lastEnding: toEnding(raw.lastEnding), found };
}

export const saveMemory = (memory: Memory): void => write(MEMORY_KEY, memory);

export function rememberEnding(memory: Memory, ending: EndingId): Memory {
  return {
    night: memory.night + 1,
    lastEnding: ending,
    found: memory.found.includes(ending) ? memory.found : [...memory.found, ending],
  };
}
