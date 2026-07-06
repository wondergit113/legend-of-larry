import type { Rect, ScreenId } from '../types';

export interface WaterScreen {
  /** Shallow-water regions Larry can wade into (slowed) to reach fish. One or
   * more rects tracing the shallows (authored in debug with the wade picker). */
  wade: Rect[];
  /** Fish spawned per visit, inclusive [min, max]. */
  fish: [number, number];
}

/**
 * Water screens (Map): Lake A2, Rivers B2 & C4, Beach D4. Each has wade zones
 * where fish appear and movement is slowed — draw them over the shallows with
 * the wade picker (debug: press T to switch the picker to wade mode). Deep water
 * is blocked by the screen's solids.
 */
export const WATER: Partial<Record<ScreenId, WaterScreen>> = {
  A2: {
    wade: [
      { x: 171, y: 100, w: 1069, h: 765 },
      { x: 1229, y: 120, w: 122, h: 629 },
      { x: 1353, y: 495, w: 98, h: 149 },
      { x: 1354, y: 222, w: 58, h: 73 },
      { x: 171, y: 860, w: 209, h: 109 },
      { x: 1726, y: 594, w: 184, h: 173 },
      { x: 1776, y: 772, w: 140, h: 43 },
      { x: 1835, y: 821, w: 77, h: 69 },
      { x: 1748, y: 381, w: 168, h: 102 },
      { x: 1776, y: 159, w: 142, h: 215 },
      { x: 1866, y: 11, w: 48, h: 356 },
    ],
    fish: [1, 3],
  },
  B2: {
    wade: [
      { x: 727, y: 479, w: 62, h: 99 },
      { x: 10, y: 591, w: 222, h: 57 },
      { x: 9, y: 655, w: 333, h: 206 },
      { x: 354, y: 717, w: 43, h: 129 },
      { x: 10, y: 87, w: 257, h: 386 },
      { x: 276, y: 186, w: 117, h: 226 },
      { x: 274, y: 84, w: 27, h: 95 },
      { x: 10, y: 469, w: 251, h: 24 },
      { x: 787, y: 122, w: 313, h: 540 },
      { x: 734, y: 283, w: 46, h: 293 },
      { x: 680, y: 302, w: 43, h: 166 },
      { x: 732, y: 120, w: 43, h: 45 },
      { x: 1106, y: 417, w: 162, h: 429 },
      { x: 880, y: 663, w: 217, h: 163 },
      { x: 1279, y: 497, w: 124, h: 427 },
      { x: 1404, y: 674, w: 133, h: 250 },
    ],
    fish: [1, 3],
  },
  C4: {
    wade: [
      { x: 333, y: 432, w: 268, h: 129 },
      { x: 392, y: 571, w: 218, h: 34 },
      { x: 443, y: 616, w: 168, h: 38 },
      { x: 522, y: 668, w: 352, h: 145 },
      { x: 876, y: 713, w: 409, h: 109 },
      { x: 617, y: 625, w: 141, h: 39 },
      { x: 377, y: 360, w: 231, h: 66 },
      { x: 415, y: 305, w: 693, h: 57 },
      { x: 474, y: 248, w: 642, h: 62 },
      { x: 838, y: 171, w: 283, h: 86 },
      { x: 613, y: 364, w: 494, h: 23 },
      { x: 826, y: 389, w: 1085, h: 45 },
      { x: 967, y: 435, w: 942, h: 36 },
      { x: 1071, y: 473, w: 842, h: 136 },
      { x: 1353, y: 605, w: 556, h: 100 },
      { x: 1584, y: 332, w: 332, h: 57 },
    ],
    fish: [1, 2],
  },
  D4: {
    wade: [
      { x: 14, y: 164, w: 140, h: 495 },
      { x: 138, y: 609, w: 30, h: 146 },
      { x: 245, y: 705, w: 1421, h: 156 },
      { x: 545, y: 580, w: 1130, h: 116 },
      { x: 638, y: 519, w: 1023, h: 61 },
      { x: 1010, y: 469, w: 676, h: 67 },
      { x: 1132, y: 419, w: 523, h: 79 },
    ],
    fish: [1, 3],
  },
};

export const waterFor = (id: ScreenId): WaterScreen | undefined => WATER[id];
