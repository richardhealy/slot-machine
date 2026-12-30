import { countSymbol, evaluateLines, gridAt } from './play';
import type { GameDefinition, Rng, Round } from './types';

// Two things casino floors do to make losing feel like nearly winning. Both only change what is
// shown, never what is paid, and both are off unless the player asks for them:
//
//   1. Small "wins". A spin that returns less than the bet is still a loss, but real machines
//      celebrate it. `isSmallWin` spots them; the screen decides how loudly to react.
//   2. Near misses. Losing spins are shown with the big prize just out of reach far more often
//      than chance would do it. `stageNearMiss` swaps in such a picture for a spin that has already lost.

/** How often a losing spin is dressed up: one in this many. */
const STAGE_EVERY = 5;
const MAX_TRIES = 400;

export const isSmallWin = (round: Round): boolean => round.win > 0 && round.win < round.bet;

/** Stops that put `symbol` on one of `rows`. Row -1 and the row after the last are just out of view. */
function stopsWith(strip: string[], symbol: string, rows: number[]): number[] {
  const n = strip.length;
  return strip.flatMap((s, i) => (s === symbol ? rows.map((row) => (((i - row) % n) + n) % n) : []));
}

/**
 * May replace the picture of a spin that lost with one that lost more dramatically.
 * The new picture is a real set of stops that also pays nothing, so the odds and payback do not move.
 */
export function stageNearMiss(def: GameDefinition, round: Round, rng: Rng): Round {
  if (round.win > 0 || round.hold || round.freeSpins || round.board || rng(STAGE_EVERY) > 0) return round;

  // Aim for the free spins if the game has them, otherwise for the best symbol on the centre line
  const target = def.freeSpins?.symbol ?? def.symbols.reduce((a, b) => ((b.pays?.[def.reels.length] ?? 0) > (a.pays?.[def.reels.length] ?? 0) ? b : a)).id;
  const inView = def.freeSpins ? [0, 1, 2] : [def.lines[0][0]];
  // Tickets roll through the whole window and slip out at the bottom; line symbols stop right beside the line
  const justMissed = def.freeSpins ? [def.rows] : [def.lines[0][0] - 1, def.lines[0][0] + 1];
  const pick = (options: number[]) => options[rng(options.length)];

  for (let tries = 0; tries < MAX_TRIES; tries++) {
    // Two reels hit, then the last one that could complete it slips by a single position
    const first = rng(def.reels.length - 2);
    const second = first + 1 + rng(def.reels.length - first - 2);
    const miss = def.reels.length - 1;
    const stops = def.reels.map((strip, reel) => {
      if (reel === first || reel === second) return pick(stopsWith(strip, target, inView));
      if (reel === miss) return pick(stopsWith(strip, target, justMissed));
      return rng(strip.length);
    });
    const grid = gridAt(def.reels, stops, def.rows);
    const quiet =
      evaluateLines(def, grid, round.bet).length === 0 &&
      (!def.freeSpins || countSymbol(grid, target) === 2) &&
      (!def.hold || countSymbol(grid, def.hold.symbol) === 0) &&
      (!def.board || countSymbol(grid, def.board.symbol) === 0);
    if (quiet) return { ...round, base: { ...round.base, stops, grid, coins: grid.map((c) => c.map(() => null)) }, stagedNearMiss: true };
  }
  return round;
}
