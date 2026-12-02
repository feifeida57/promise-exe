import nohMask from '../assets/noh-mask.png';
import type { DreadBand } from '../engine/select';

/**
 * Ellis Crane wears a real Noh mask: Japan, 1336 to 1573, The Met, public domain (ASSETS.md). It is the
 * only photo in the game; everything around it is drawn here. In Room 13B he sits against lit blinds
 * with the desk light below him. On the desktop he appears only as a reflection in the screen.
 */

export type Mood = 'smug' | 'tense' | 'cracked';

// Shapes in a 400x460 box. The desk line is y 376.

// Seated, elbows planted wide on the desk, hands together out of sight.
const SEATED =
  'M36 382C35 370 36 362 40 352L52 318C55 304 57 290 64 278C72 264 88 258 106 256C128 251 150 245 168 240' +
  'L232 240C250 245 274 248 294 252C312 254 328 260 336 274C343 286 345 300 348 314L360 350' +
  'C364 360 365 370 364 382Z';

// His own face behind the mask: only a sliver of jaw shows, and the neck.
const FACE =
  'M156.5 126C155 142 154.6 164 156.6 182C158.6 199 166 214 177 224C184 230 192 233.5 200 233.5' +
  'C208 233.5 216 230 223 224C234 214 241.4 199 243.4 182C245.4 164 245 142 243.5 126' +
  'C238 112 220 104 200 104C180 104 162 112 156.5 126Z';
const NECK = 'M181.5 221C182.5 231 182 240 180.5 249L219.5 249C218 240 217.5 231 218.5 221Z';

// Short hair with a side part, over the top edge of the mask as on a real head.
const HAIR =
  'M153.4 150C152 140 151 131 151.2 122C151.5 106 156 95 166 88C175 82.5 188 79.6 202 79.4' +
  'C217 79.2 230 82 239.5 89C247 95 250 105 249.6 118C249.3 130 248.3 140 246.6 150L243.8 150' +
  'C243.4 140 242.4 130 240 122C236.6 114 229.4 108.8 220 106.6C212 105 204 104.4 197 104.8' +
  'C186 105.4 176 107.6 168 112C162 116 158.6 122 157.6 130C157 138 156.9 144 156.4 150Z';

// Where the mask photo (300x530 px) sits on his face.
const MASK_BOX = { x: 161.85, y: 100.15, width: 75.65, height: 133.65 };

type Pt = readonly [number, number];
type Bezier = readonly [Pt, Pt, Pt, Pt];

// The crown of his head, left to right: the outline loose hairs stand off.
const CROWN: readonly Bezier[] = [
  [[151.2, 122], [151.5, 106], [156, 95], [166, 88]],
  [[166, 88], [175, 82.5], [188, 79.6], [202, 79.4]],
  [[202, 79.4], [217, 79.2], [230, 82], [239.5, 89]],
  [[239.5, 89], [247, 95], [250, 105], [249.6, 118]],
];

function pointOn([p0, c1, c2, p3]: Bezier, t: number): { pt: Pt; tan: Pt } {
  const s = 1 - t;
  const at = (k: 0 | 1) => s * s * s * p0[k] + 3 * s * s * t * c1[k] + 3 * s * t * t * c2[k] + t * t * t * p3[k];
  const slope = (k: 0 | 1) => 3 * s * s * (c1[k] - p0[k]) + 6 * s * t * (c2[k] - c1[k]) + 3 * t * t * (p3[k] - c2[k]);
  const len = Math.hypot(slope(0), slope(1)) || 1;
  return { pt: [at(0), at(1)], tan: [slope(0) / len, slope(1) / len] };
}

/** Loose hairs against the lit window, combed away from the part. Seeded, so every render matches. */
const HAIRS: readonly { readonly d: string; readonly width: string }[] = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = (v: number) => v.toFixed(2);
  const hairs: { d: string; width: string }[] = [];
  for (const curve of CROWN) {
    for (let i = 0; i < 11; i++) {
      const { pt, tan } = pointOn(curve, (i + rnd() * 0.8) / 11);
      const out: Pt = [tan[1], -tan[0]];
      const away = pt[0] > 178 ? 1 : -1;
      const tilt = (0.45 + rnd() * 0.5) * away;
      const len = 1.1 + rnd() * 1.9;
      const dir: Pt = [
        out[0] * Math.cos(tilt) + tan[0] * Math.sin(tilt),
        out[1] * Math.cos(tilt) + tan[1] * Math.sin(tilt),
      ];
      const a: Pt = [pt[0] - out[0] * 0.8, pt[1] - out[1] * 0.8];
      const b: Pt = [pt[0] + dir[0] * len, pt[1] + dir[1] * len];
      const m: Pt = [(a[0] + b[0]) / 2 + tan[0] * 0.4 * away, (a[1] + b[1]) / 2 + tan[1] * 0.4 * away];
      hairs.push({ d: `M${n(a[0])} ${n(a[1])}Q${n(m[0])} ${n(m[1])} ${n(b[0])} ${n(b[1])}`, width: n(0.35 + rnd() * 0.35) });
    }
  }
  return hairs;
})();

// The old head shape, turned a little. Only the blurred reflection uses it.
const HEAD =
  'M196 80C224 79 244 92 250 116C254 132 254 146 252 156C258 156 262 166 260 178C258 189 253 195 247 194' +
  'C246 204 244 212 243 220L246 252L162 252L165 222C159 219 154 216 152 210C149 203 146 196 145 188' +
  'C143 178 142 168 143 160C144 152 146 148 145 142C144 134 145 128 147 122C149 103 166 82 196 80Z';

// Standing behind you, arms down. Only the screen reflection uses it, blurred.
const STANDING =
  'M164 236C150 244 128 250 104 256C82 262 64 270 56 290C50 304 48 330 47 360L44 460L358 460L354 360' +
  'C353 330 351 302 345 286C337 266 318 257 296 252C274 247 254 242 244 232Z';

function Standing() {
  return (
    <>
      <path d={STANDING} />
      <path d={HEAD} transform="rotate(-2 200 248)" />
    </>
  );
}

function Blinds() {
  return (
    <svg class="scene-window" viewBox="0 0 400 460" aria-hidden="true">
      <defs>
        <radialGradient id="r13-light" cx="0.5" cy="0.4" r="0.66">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.92" />
          <stop offset="0.55" stop-color="currentColor" stop-opacity="0.4" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0.07" />
        </radialGradient>
        <pattern id="r13-slats" x="24" y="16" width="352" height="11" patternUnits="userSpaceOnUse">
          <rect width="352" height="7.8" fill="#07080b" />
          <rect y="7.8" width="352" height="0.8" fill="#000" fill-opacity="0.55" />
          <rect width="352" height="0.7" fill="currentColor" fill-opacity="0.2" />
        </pattern>
        <filter id="r13-bloom" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="2.2" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Floor-to-ceiling glass behind his desk, blinds down. */}
      <g filter="url(#r13-bloom)">
        <rect x="24" y="16" width="352" height="352" fill="url(#r13-light)" />
        <rect x="24" y="16" width="352" height="352" fill="url(#r13-slats)" />
      </g>
      <path d="M88 16V368M332 16V368" stroke="currentColor" stroke-opacity="0.1" stroke-width="0.8" />
      <rect x="292" y="16" width="7" height="352" fill="#060709" />
      <rect x="24" y="16" width="352" height="352" fill="none" stroke="#0a0b0f" stroke-width="7" />
      <rect x="14" y="368" width="372" height="8" fill="#08090c" />
      <rect x="14" y="368" width="372" height="1" fill="currentColor" fill-opacity="0.22" />
    </svg>
  );
}

/** Dark, a little warmer low down where the lamp reaches, thin enough at the rim for the window to show. */
function Ear() {
  return (
    <g filter="url(#r13-b04)">
      <path
        fill="url(#r13-ear)"
        d="M153.5 147C149.5 144.8 145.6 147.2 144.4 153.4C143.4 160 144 168 146 175C147.6 180.6 150.6 184.6 154.4 185.4C155.2 172 155 158 153.5 147Z"
      />
      <path
        fill="#080605"
        fill-opacity="0.8"
        d="M151.8 152.5C149 152.4 147.6 156.6 147.8 162.4C148 168 149.6 172.6 152 174.6C152.8 167 152.9 159.4 151.8 152.5Z"
      />
      <path
        fill="none"
        stroke="#8a3d2d"
        stroke-opacity="0.32"
        stroke-width="0.9"
        d="M153 147.6C149.2 145.8 146.2 148.2 145.2 153.8C144.2 160.4 144.9 168 146.8 174.6"
      />
    </g>
  );
}

/** Shirt, a small dark tie, and lapels whose edges just catch the lamp. */
function Suit() {
  return (
    <>
      <path d="M177 240L200 298L223 240Z" fill="url(#r13-shirt)" opacity="0.85" />
      <path d="M180 238L199 252L191 258L177 243Z" fill="#34373c" opacity="0.8" />
      <path d="M220 238L201 252L209 258L223 243Z" fill="#34373c" opacity="0.8" />
      <path d="M195.4 249H204.6L203.3 258H196.7Z" fill="#131418" />
      <path d="M196.7 258L194 298H206L203.3 258Z" fill="#0f1013" />
      <g filter="url(#r13-b04)">
        <path fill="url(#r13-lapel)" d="M178 240L199.5 300L187 307C180 290 168 276 156 268L165 259L170 252Z" />
        <path fill="url(#r13-lapel)" d="M222 240L200.5 300L213 307C220 290 232 276 244 268L235 259L230 252Z" />
        <path
          fill="none"
          stroke="#2c2f36"
          stroke-opacity="0.75"
          stroke-width="0.8"
          d="M187 307C180 290 168 276 156 268L165 259M213 307C220 290 232 276 244 268L235 259"
        />
      </g>
    </>
  );
}

function Hair() {
  return (
    <g filter="url(#r13-hair)">
      <path fill="url(#r13-hair-tone)" d={HAIR} />
      <g fill="none" stroke="#0d0f12" stroke-linecap="round" filter="url(#r13-b04)">
        {HAIRS.map((hair) => (
          <path key={hair.d} d={hair.d} stroke-width={hair.width} />
        ))}
      </g>
      <path d="M180 82.6C176.4 89 174 97 173 106.5" fill="none" stroke="#07080a" stroke-width="1.2" />
      <path
        d="M184 85C197 86 212 88.5 229 95M187 90.5C200 91 215 94 232 100.5M166 92C170 88.5 174 86.5 177.5 85.5"
        fill="none"
        stroke="#2a2e35"
        stroke-width="0.6"
        stroke-opacity="0.65"
      />
      {/* The window's light along the top of his head. */}
      <path
        d="M156 106C160 94 172 86 188 83.6C204 82 222 84 236 91.5C242 95.5 245 100.5 247 107"
        fill="none"
        stroke="currentColor"
        stroke-opacity="0.34"
        stroke-width="1.5"
        filter="url(#r13-b1)"
      />
    </g>
  );
}

function Figure() {
  return (
    <svg class="scene-crane" viewBox="0 0 400 460">
      <defs>
        {/* The suit catches a little of the room's light at the shoulders (app.css sets the stops). */}
        <linearGradient id="r13-body" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="0" y2="380">
          <stop class="body-top" offset="0" />
          <stop class="body-low" offset="1" />
        </linearGradient>
        {/* The desk light is below him: skin is darkest at the temples, warmest under the jaw. */}
        <linearGradient id="r13-skin" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="250">
          <stop offset="0" stop-color="#0b0908" />
          <stop offset="0.55" stop-color="#1c1512" />
          <stop offset="1" stop-color="#3b2b23" />
        </linearGradient>
        <linearGradient id="r13-ear" gradientUnits="userSpaceOnUse" x1="0" y1="146" x2="0" y2="186">
          <stop offset="0" stop-color="#110c0b" />
          <stop offset="1" stop-color="#2d211b" />
        </linearGradient>
        <linearGradient id="r13-shirt" gradientUnits="userSpaceOnUse" x1="0" y1="238" x2="0" y2="300">
          <stop offset="0" stop-color="#202226" />
          <stop offset="1" stop-color="#4d5056" />
        </linearGradient>
        <linearGradient id="r13-lapel" gradientUnits="userSpaceOnUse" x1="0" y1="240" x2="0" y2="310">
          <stop offset="0" stop-color="#15171b" />
          <stop offset="1" stop-color="#0b0c0e" />
        </linearGradient>
        <linearGradient id="r13-hair-tone" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="152">
          <stop offset="0" stop-color="#1d2025" />
          <stop offset="0.5" stop-color="#121418" />
          <stop offset="1" stop-color="#0c0d10" />
        </linearGradient>
        <linearGradient id="r13-under-light" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="232">
          <stop offset="0" stop-color="#000" stop-opacity="0.62" />
          <stop offset="0.5" stop-color="#000" stop-opacity="0.2" />
          <stop offset="1" stop-color="#000" stop-opacity="0" />
        </linearGradient>
        <clipPath id="r13-mask-clip">
          <ellipse cx="200" cy="167" rx="37" ry="65" />
        </clipPath>
        {/* Every filter works in sRGB: in the default linearRGB these near-black tones band. */}
        <filter id="r13-soft" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
        <filter id="r13-b04" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="0.4" />
        </filter>
        <filter id="r13-b1" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="1" />
        </filter>
        <filter id="r13-b3" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        {/* Short hair breaks his outline a little; a vector curve is too clean. */}
        <filter id="r13-hair" x="-5%" y="-10%" width="110%" height="120%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
        {/* Old lacquer under a warm desk lamp. */}
        <filter id="r13-mask-tint" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="0.96 0 0 0 0.02  0 0.9 0 0 0.015  0 0 0.76 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1" exponent="1.25" offset="0" />
            <feFuncG type="gamma" amplitude="1" exponent="1.25" offset="0" />
            <feFuncB type="gamma" amplitude="1" exponent="1.25" offset="0" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter="url(#r13-soft)">
        <path fill="url(#r13-body)" d={SEATED} />
        <path fill="url(#r13-skin)" d={NECK} />
        <path fill="url(#r13-skin)" d={FACE} />
      </g>
      <Ear />
      <g transform="matrix(-1 0 0 1 400 0)">
        <Ear />
      </g>
      <Suit />
      {/* The mask stands a little off his face, and the light from below throws its shadow upward. */}
      <ellipse cx="200" cy="165" rx="36" ry="64" fill="#000" opacity="0.65" filter="url(#r13-b3)" />
      <g class="crane-mask">
        <image href={nohMask} {...MASK_BOX} preserveAspectRatio="none" filter="url(#r13-mask-tint)" />
        <g clip-path="url(#r13-mask-clip)">
          <rect class="mask-shade" x="150" y="95" width="100" height="140" fill="url(#r13-under-light)" opacity="0.7" />
        </g>
      </g>
      <Hair />
    </svg>
  );
}

function Desk({ paper }: { paper: boolean }) {
  return (
    <svg class="scene-desk" viewBox="0 0 400 460" aria-hidden="true">
      <defs>
        <linearGradient id="r13-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#121318" />
          <stop offset="1" stop-color="#040405" />
        </linearGradient>
        <linearGradient id="r13-brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#9c8a60" />
          <stop offset="1" stop-color="#3f3726" />
        </linearGradient>
        <pattern id="r13-gloss" y="378" width="400" height="8" patternUnits="userSpaceOnUse">
          <rect y="5.4" width="400" height="1.3" fill="currentColor" />
        </pattern>
      </defs>
      <rect y="376" width="400" height="84" fill="url(#r13-desk)" />
      {/* The blinds, reflected in the polished desk. */}
      <rect y="378" width="400" height="50" fill="url(#r13-gloss)" opacity="0.06" />
      <rect y="376" width="400" height="1.2" fill="currentColor" fill-opacity="0.32" />
      {paper && (
        <g class="scene-paper" transform="translate(122 426) rotate(-5)">
          <rect x="-40" y="-15" width="80" height="34" fill="#d8d2c2" />
          <path d="M-32 -7H24M-32 -1H30M-32 5H18M-32 12H-4" stroke="#8b8577" stroke-width="1.4" />
        </g>
      )}
      <g transform="translate(200 402)">
        <path d="M-55 -11H55L59 11H-59Z" fill="#0b0a08" />
        <rect x="-52" y="-10" width="104" height="15" rx="1" fill="url(#r13-brass)" />
        <text
          y="0.6"
          text-anchor="middle"
          font-size="8.6"
          letter-spacing="2.2"
          fill="#1c170e"
          font-family="Georgia, 'Times New Roman', serif"
        >
          ELLIS CRANE
        </text>
      </g>
      {/* His pen, ready for your signature. */}
      <g transform="translate(292 422) rotate(-16)">
        <rect x="-27" y="-1.7" width="54" height="3.4" rx="1.7" fill="#0c0d10" />
        <rect x="-27" y="-1.7" width="54" height="1" rx="0.5" fill="currentColor" fill-opacity="0.45" />
        <rect x="19" y="-2" width="7" height="4" rx="1" fill="#8a7a52" />
      </g>
    </svg>
  );
}

interface SceneProps {
  mood: Mood;
  /** Changes on every new line or fumble, so his small movements replay. */
  beat: string;
  /** During the final offer the agreement lies on his desk. */
  paper: boolean;
}

export function RoomScene({ mood, beat, paper }: SceneProps) {
  return (
    <div
      class={`scene scene--${mood}`}
      role="img"
      aria-label="Ellis Crane in a pale Noh mask, seated against the lit blinds of Room 13B"
    >
      <Blinds />
      <div class="scene-flash" key={`flash-${beat}`} aria-hidden="true" />
      <div class="crane-pose" aria-hidden="true">
        <div class="crane-speak" key={`speak-${beat}`}>
          <Figure />
        </div>
      </div>
      <Desk paper={paper} />
    </div>
  );
}

// Where he stands in the 1600x1000 reflection: close, over your right shoulder.
const BEHIND_YOU = 'translate(760 -30) scale(2.25)';

/**
 * R4.5: from the dread band the blinds reflect in the screen. At panic someone stands between you
 * and that window: the reflected stripes stop at his outline. A reflection only adds light, so he is
 * drawn as the place where the light is missing, except for the one pale thing on him: the mask.
 */
export function Reflection({ band }: { band: DreadBand }) {
  if (band !== 'dread' && band !== 'panic') return null;
  return (
    <div class={`reflection reflection--${band}`} aria-hidden="true">
      <svg class="reflection-glare" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern
            id="refl-slats"
            width="1600"
            height="17"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-7) skewX(-8)"
          >
            <rect y="11" width="1600" height="6" fill="currentColor" />
          </pattern>
          <radialGradient id="refl-fade" cx="0.7" cy="0.3" r="0.55">
            <stop offset="0" stop-color="#fff" />
            <stop offset="1" stop-color="#000" />
          </radialGradient>
          {/* The window's light smeared across the glass, brightest behind where his head would be.
              Stripes alone break his outline into dashes; a smooth glow keeps it one shape. */}
          <radialGradient id="refl-glow" cx="0.75" cy="0.33" r="0.45">
            <stop offset="0" stop-color="currentColor" stop-opacity="0.5" />
            <stop offset="1" stop-color="currentColor" stop-opacity="0" />
          </radialGradient>
          <filter id="refl-hole" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
          <filter id="refl-face" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
          <mask id="refl-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1000">
            <rect width="1600" height="1000" fill="url(#refl-fade)" />
            {band === 'panic' && (
              <g class="reflection-figure" transform={BEHIND_YOU} filter="url(#refl-hole)" fill="#000">
                <Standing />
              </g>
            )}
          </mask>
        </defs>
        <g mask="url(#refl-mask)">
          <rect class="reflection-glow" width="1600" height="1000" fill="url(#refl-glow)" />
          <rect width="1600" height="1000" fill="url(#refl-slats)" />
        </g>
        {band === 'panic' && (
          <g class="reflection-face" transform={BEHIND_YOU} filter="url(#refl-face)">
            <image href={nohMask} {...MASK_BOX} preserveAspectRatio="none" />
          </g>
        )}
      </svg>
    </div>
  );
}
