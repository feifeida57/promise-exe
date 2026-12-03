import type { ImageKey } from '../chapter/types';
import ava from '../assets/ch1/ava.jpg';
import cctvBehind from '../assets/ch1/cctvBehind.jpg';
import cctvEmpty from '../assets/ch1/cctvEmpty.jpg';
import cctvWalk from '../assets/ch1/cctvWalk.jpg';
import desk from '../assets/ch1/desk.jpg';
import mark from '../assets/ch1/mark.jpg';
import proPassport from '../assets/ch1/proPassport.jpg';
import proPhone from '../assets/ch1/proPhone.jpg';
import proRiver from '../assets/ch1/proRiver.jpg';
import proVan from '../assets/ch1/proVan.jpg';

/** Every chapter image, bundled by Vite (no network request after load, R10.1). */
export const IMAGES: Readonly<Record<ImageKey, string>> = {
  ava,
  cctvBehind,
  cctvEmpty,
  cctvWalk,
  desk,
  mark,
  proPassport,
  proPhone,
  proRiver,
  proVan,
};

export { default as nohMask } from '../assets/noh-mask.png';
