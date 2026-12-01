import { useState } from 'preact/hooks';
import { story } from '../content/story';
import { RULES } from '../engine/rules';
import type { Memory, Settings } from './storage';

interface Props {
  memory: Memory;
  settings: Settings;
  onStart: () => void;
  onSettings: (settings: Settings) => void;
  onYourLedger: () => void;
}

const HOW_TO_PLAY: readonly string[] = [
  'It is 11:00 PM. At midnight your director wants you in Room 13B with a pen.',
  `Read Mail, Chat, Files and Calendar. Opening something new costs ${RULES.openMinutes} minutes.`,
  'Click the faintly glowing lines to clip them as evidence.',
  'In the Ledger, pick a clause of a promise, pick the evidence that proves or breaks it, and pin it. Wrong pins cost time and raise dread.',
  `Dread changes what you see, and high dread scrambles words. Breathe lowers it by ${RULES.breatheRelief} for ${RULES.breatheMinutes} minutes, ${RULES.maxBreaths} times a night.`,
  'In the meeting, counter his lines with your stamped cards. Then decide what to do with the pen.',
];

export function Title({ memory, settings, onStart, onSettings, onYourLedger }: Props) {
  const [help, setHelp] = useState(false);
  return (
    <div class="title-screen">
      <div class="title-card">
        <p class="title-kicker">Hollowmere Workplace OS · night shift</p>
        <h1 class="title-logo glitch-text" data-text="PROMISE.EXE">
          PROMISE.EXE
        </h1>
        <p class="tagline">Your boss made you promises. The system kept the receipts.</p>
        <div class="title-actions">
          <button type="button" class="btn primary big" onClick={onStart}>
            {memory.night > 1 ? `Begin night #${memory.night}` : 'Begin shift'}
          </button>
          <button type="button" class="btn ghost" aria-expanded={help} onClick={() => setHelp(!help)}>
            How to play
          </button>
          {memory.found.length > 0 && (
            <button type="button" class="btn ghost" onClick={onYourLedger}>
              Your Ledger
            </button>
          )}
        </div>
        {help && (
          <ol class="howto">
            {HOW_TO_PLAY.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        )}
        <div class="toggles">
          <label class="toggle">
            <input
              type="checkbox"
              checked={settings.sound}
              onChange={(e) => onSettings({ ...settings, sound: e.currentTarget.checked })}
            />
            Sound
          </label>
          <label class="toggle">
            <input
              type="checkbox"
              checked={settings.reduceEffects}
              onChange={(e) => onSettings({ ...settings, reduceEffects: e.currentTarget.checked })}
            />
            Reduce effects (no flicker, shake or flashes)
          </label>
        </div>
        <p class="note">Content note: workplace dread, flickering lights, mild jump scares. No gore. About 10 minutes.</p>
        {memory.found.length > 0 && (
          <p class="found">
            Endings found: {memory.found.length}/{story.endings.length}
          </p>
        )}
      </div>
    </div>
  );
}
