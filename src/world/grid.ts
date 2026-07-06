import type { Col, Direction, ScreenId } from '../types';

/** The 4×4 grid columns, left → right. */
const COLS: readonly Col[] = ['A', 'B', 'C', 'D'];

/**
 * The neighbouring screen id in a given direction, or null if that would fall
 * off the grid. Pure grid maths over the A1–D4 coordinate scheme:
 *   columns A→D run west→east, rows 1→4 run north→south.
 */
export function neighbour(id: ScreenId, dir: Direction): ScreenId | null {
  let c = COLS.indexOf(id[0] as Col);
  let r = Number(id[1]) - 1;
  if (dir === 'left') c -= 1;
  else if (dir === 'right') c += 1;
  else if (dir === 'up') r -= 1;
  else if (dir === 'down') r += 1;
  if (c < 0 || c > 3 || r < 0 || r > 3) return null;
  return `${COLS[c]}${r + 1}` as ScreenId;
}

/** Direction you arrive *from* when travelling `dir` (i.e. the entry edge). */
export const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};
