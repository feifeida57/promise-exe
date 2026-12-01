import type { DreadBand } from '../engine/select';

/**
 * Ellis Crane is never drawn as a face. In Room 13B he is a dark shape against lit blinds;
 * on the desktop he appears only as a reflection in the screen. What you do not see does the work.
 */

export type Mood = 'smug' | 'tense' | 'cracked';

// Shapes in a 400x460 box. The head is turned a little to his right: one ear shows, the other side
// is cheek and jaw. Hair is short with a flat top.
const HEAD =
  'M196 80C224 79 244 92 250 116C254 132 254 146 252 156C258 156 262 166 260 178C258 189 253 195 247 194' +
  'C246 204 244 212 243 220L246 252L162 252L165 222C159 219 154 216 152 210C149 203 146 196 145 188' +
  'C143 178 142 168 143 160C144 152 146 148 145 142C144 134 145 128 147 122C149 103 166 82 196 80Z';

// Seated at his desk (the desk line is y 376). A round head on a dome of shoulders reads as the
// "default avatar" icon, so he is a man in a suit instead: squared shoulders, the right one a little
// higher, elbows planted wide on the desk, hands together out of sight.
const SEATED =
  'M36 382C35 370 36 362 40 352L52 318C55 304 57 290 64 278C72 264 88 258 106 256C128 251 150 245 166 236' +
  'L238 234C252 242 274 248 294 252C312 254 328 260 336 274C343 286 345 300 348 314L360 350' +
  'C364 360 365 370 364 382Z';

// Standing behind you, arms down. Only the screen reflection uses it, blurred.
const STANDING =
  'M164 236C150 244 128 250 104 256C82 262 64 270 56 290C50 304 48 330 47 360L44 460L358 460L354 360' +
  'C353 330 351 302 345 286C337 266 318 257 296 252C274 247 254 242 244 232Z';

const Head = ({ hair }: { hair?: boolean }) => (
  <path d={HEAD} transform="rotate(-2 200 248)" filter={hair ? 'url(#r13-hair)' : undefined} />
);

function Seated() {
  return (
    <>
      <path d={SEATED} />
      <Head hair />
    </>
  );
}

function Standing() {
  return (
    <>
      <path d={STANDING} />
      <Head />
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

function Figure() {
  return (
    <svg class="scene-crane" viewBox="0 0 400 460">
      <defs>
        {/* One gradient for every part, so the neck and shoulders meet without a seam. */}
        <linearGradient id="r13-body" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="380">
          <stop class="body-top" offset="0" />
          <stop class="body-low" offset="1" />
        </linearGradient>
        {/* Both filters work in sRGB: in the default linearRGB these near-black tones collapse into
            two flat bands, and the hair noise would push the whole head sideways. */}
        {/* Short hair breaks the outline of his head a little; a vector curve is too clean. */}
        <filter id="r13-hair" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="7" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* The edge is a little soft, as through a lens. */}
        <filter id="r13-soft" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
      </defs>
      <g filter="url(#r13-soft)" fill="url(#r13-body)">
        <Seated />
      </g>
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
      aria-label="Ellis Crane, a dark shape against the lit blinds of Room 13B"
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
 * drawn as the place where the light is missing.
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
      </svg>
    </div>
  );
}
