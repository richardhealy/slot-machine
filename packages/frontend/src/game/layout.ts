import type { GameDefinition } from 'engine';

// Sizes in grid units (--u). The cabinet is drawn for three reels and stretches for more.
export const CELL = 92;
export const ROW_Y = [51, 138, 225]; // Centre of each row in the window. The drum is round, so the outer rows sit closer in.
const WINDOW = 300; // Reel window of the three-reel cabinet

export interface Layout {
  reel: number;
  gap: number;
  /** Width of the reel window. */
  window: number;
  /** How much wider the cabinet is than the three-reel one. */
  extra: number;
  /** How far the reels and controls move down to make room for the jackpots. */
  shift: number;
}

export function layoutOf(def: GameDefinition): Layout {
  const count = def.reels.length;
  const [reel, gap] = count <= 3 ? [96, 6] : [78, 5];
  const window = Math.max(WINDOW, count * reel + (count - 1) * gap);
  return { reel, gap, window, extra: window - WINDOW, shift: def.jackpots ? 64 : 0 };
}

/** Horizontal centre of a reel in the window. */
export const reelX = ({ reel, gap }: Layout, index: number) => index * (reel + gap) + reel / 2;
