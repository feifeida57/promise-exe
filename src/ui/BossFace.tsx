import { cls } from './kit';

export type Mood = 'smug' | 'tense' | 'cracked';

const MOUTH: Readonly<Record<Mood, string>> = {
  smug: 'M72 126 Q100 150 128 126',
  tense: 'M80 130 Q100 134 120 130',
  cracked: 'M76 130 L86 125 L95 133 L104 124 L113 133 L124 127',
};

/** Ellis Crane, drawn in code. The smile is the tell. */
export function BossFace({ mood, glitch = false, label = 'Ellis Crane' }: { mood: Mood; glitch?: boolean; label?: string }) {
  const eyeHeight = mood === 'cracked' ? 1.4 : mood === 'tense' ? 2.2 : 3.2;
  return (
    <svg class={cls('boss', { glitch, [`boss--${mood}`]: true })} viewBox="0 0 200 240" role="img" aria-label={label}>
      <defs>
        <radialGradient id="boss-glow" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stop-color="var(--boss-glow)" stop-opacity="0.32" />
          <stop offset="100%" stop-color="var(--boss-glow)" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="104" r="98" fill="url(#boss-glow)" />
      <path class="boss-suit" d="M26 240 C32 186 64 164 100 164 C136 164 168 186 174 240 Z" />
      <path class="boss-shirt" d="M82 166 L100 198 L118 166 Z" />
      <path class="boss-tie" d="M96 176 L104 176 L109 224 L100 234 L91 224 Z" />
      <ellipse class="boss-head" cx="100" cy="100" rx="45" ry="57" />
      <path class="boss-hair" d="M56 88 C58 50 80 38 100 38 C123 38 144 52 144 88 C135 66 117 59 100 59 C83 59 65 66 56 88 Z" />
      <ellipse class="boss-eye" cx="82" cy="98" rx="7.5" ry={eyeHeight} />
      <ellipse class="boss-eye" cx="118" cy="98" rx="7.5" ry={eyeHeight} />
      <path class="boss-mouth" d={MOUTH[mood]} />
    </svg>
  );
}
