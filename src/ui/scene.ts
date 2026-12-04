import type { Watch } from '../chapter/types';

/**
 * Where things sit in the chapter's photos, in percent of the image. Measured on the entrant's
 * photos after the crops listed in ASSETS.md; if a photo changes, measure again and change only these numbers.
 */
export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** desk.jpg and the CCTV photos are 16:9. */
export const SCENE_WIDTH = 1280;
export const SCENE_HEIGHT = 720;

/** The monitor's screen in desk.jpg: the live workstation is drawn inside it. */
export const SCREEN_RECT: Rect = { left: 18.33, top: 7.33, width: 69.39, height: 71.6 };

/** You at desk 41 (the nearest desk, lower right) in cctvWalk.jpg and cctvBehind.jpg: the red box goes here. */
export const CCTV_DESK41: Rect = { left: 72.97, top: 48.35, width: 12.26, height: 45.16 };

/** How dark his shadow lies on your desk (R4.1). */
export const SHADOW_OPACITY: Readonly<Record<Watch, number>> = { far: 0, near: 0.35, behind: 0.7 };

/** The step with the face-swapped video call: a hint there makes the Noh mask flicker through. */
export const FACE_SWAP_STEP = 'd4';

/** Cut-in lengths (R4.2), the day card, the d4 face-swap glitch. */
export const CUT_WALK_MS = 1200;
export const CUT_BEHIND_MS = 1500;
export const DAY_CARD_MS = 1000;
export const GLITCH_MS = 800;
/** After an answer: time to read Mark's reply before the next day. */
export const AFTER_MS = 1800;
/** After the last answer: time to read it before the ending screen. */
export const ENDING_HOLD_MS = 2800;
/** Each prologue slide. */
export const SLIDE_MS = 5000;
/** Gap between two footsteps. */
export const FOOTSTEP_GAP_MS = 520;

/** CSS for a rect, positioned inside its image. */
export const rectStyle = (rect: Rect): Record<string, string> => ({
  left: `${rect.left}%`,
  top: `${rect.top}%`,
  width: `${rect.width}%`,
  height: `${rect.height}%`,
});
