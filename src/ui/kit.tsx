import { useEffect, useState } from 'preact/hooks';
import { dreadBand, type DreadBand } from '../engine/select';
import type { AppId, Stamp } from '../engine/types';

/** Join a base class with the flags that are on. */
export function cls(base: string, flags: Readonly<Record<string, boolean>> = {}): string {
  return [base, ...Object.entries(flags).filter(([, on]) => on).map(([name]) => name)].join(' ');
}

export function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof matchMedia === 'function' && matchMedia(query).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const list = matchMedia(query);
    const onChange = () => setReduced(list.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function StampMark({ stamp }: { stamp: Stamp }) {
  return <span class={`stamp stamp--${stamp.toLowerCase()}`}>{stamp}</span>;
}

const BAND_LABEL: Readonly<Record<DreadBand, string>> = {
  calm: 'Calm',
  uneasy: 'Uneasy',
  // Not "Dread": the meter is already called Dread, and "DREAD ▬ DREAD" reads like a typo.
  dread: 'Afraid',
  panic: 'Panic',
};

export function DreadMeter({ dread }: { dread: number }) {
  const band = dreadBand(dread);
  return (
    <div
      class={`dread dread--${band}`}
      role="meter"
      aria-label="Dread"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={dread}
    >
      <span class="dread-label">Dread</span>
      <span class="dread-track">
        <span class="dread-fill" style={{ width: `${dread}%` }} />
      </span>
      <span class="dread-band">{BAND_LABEL[band]}</span>
    </div>
  );
}

/** R1.5: mute or unmute at any time during a run. */
export function SoundToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      class="btn ghost sound-toggle"
      aria-pressed={on}
      title={on ? 'Mute sound' : 'Turn sound on'}
      onClick={onToggle}
    >
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={on ? 'M4 9h4l5-4v14l-5-4H4z M16 9c1.5 1.5 1.5 4.5 0 6 M18.5 6.5c3 3 3 8 0 11' : 'M4 9h4l5-4v14l-5-4H4z M16 9l5 6 M21 9l-5 6'}
        />
      </svg>
      <span class="sr-only">Sound</span>
    </button>
  );
}

export type ViewId = AppId | 'ledger';

const ICON_PATHS: Readonly<Record<ViewId, string>> = {
  mail: 'M3 6h18v12H3z M3 6l9 7 9-7',
  chat: 'M4 5h16v10H9l-5 4z',
  files: 'M4 4h7l2 2h7v13H4z',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5',
  ledger: 'M6 3h10l3 3v15H6z M9 9h7 M9 13h7 M9 17h4',
};

export function Icon({ id }: { id: ViewId }) {
  return (
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICON_PATHS[id]} />
    </svg>
  );
}
