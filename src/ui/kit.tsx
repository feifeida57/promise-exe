import { useEffect, useState } from 'preact/hooks';
import { useLocale } from './i18n';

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

/** A labelled 0-100 bar: the supervisor's suspicion (red) or Mark's doubt (blue). */
export function Meter({ label, value, tone }: { label: string; value: number; tone: 'red' | 'blue' }) {
  return (
    <span class="meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <span class="meter-label">{label}</span>
      <i class={`bar bar--${tone}`}>
        <i style={{ width: `${value}%` }} />
      </i>
      <b class={`meter-value meter-value--${tone}`}>{value}%</b>
    </span>
  );
}

/** Mute or unmute at any time during a run. */
export function SoundToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const { t } = useLocale();
  return (
    <button type="button" class="btn ghost sound-toggle" aria-pressed={on} title={on ? t.muteSound : t.soundOn} onClick={onToggle}>
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={on ? 'M4 9h4l5-4v14l-5-4H4z M16 9c1.5 1.5 1.5 4.5 0 6 M18.5 6.5c3 3 3 8 0 11' : 'M4 9h4l5-4v14l-5-4H4z M16 9l5 6 M21 9l-5 6'}
        />
      </svg>
      <span class="sr-only">{t.sound}</span>
    </button>
  );
}

/** "+12", "−5", "0". */
export const signed = (value: number): string => (value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0');
