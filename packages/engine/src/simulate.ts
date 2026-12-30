import { jackpotsIn, playRound, seedPots } from './play';
import type { GameDefinition, Rng } from './types';

export interface Report {
  spins: number;
  /** Share of all bets paid back, and one standard error of that measurement. */
  payback: number;
  margin: number;
  /** Where the payback comes from. `growth` is money still waiting in the jackpots. */
  from: { lines: number; freeSpins: number; hold: number; board: number; growth: number };
  /** One spin in this many pays anything, and pays more than the bet. */
  paysEvery: number;
  profitEvery: number;
  /** Share of paying spins that return less than the bet. */
  smallerThanBet: number;
  freeSpinsEvery: number;
  holdEvery: number;
  averageFreeSpins: number;
  averageHold: number;
  boardEvery: number;
  averageBoard: number;
  /** Share of trips along the board that reach the finish, and rolls per trip. */
  boardFinishes: number;
  averageRolls: number;
  jackpots: Record<string, number>;
  biggest: number;
  /** Standard deviation of one spin, in bets. Higher means wilder. */
  swing: number;
}

/** Plays a game many times and measures how it behaves. Results are in multiples of the bet. */
export function simulate(def: GameDefinition, spins: number, rng: Rng): Report {
  const bet = def.defaultBet;
  const pots = seedPots(def, bet);
  const seeds = seedPots(def, bet);
  const jackpots: Record<string, number> = Object.fromEntries((def.jackpots ?? []).map((j) => [j.id, 0]));
  let lines = 0, free = 0, hold = 0, squares = 0, paid = 0, profit = 0, small = 0, freeCount = 0, holdCount = 0, biggest = 0;
  let board = 0, boardCount = 0, finishes = 0, rolls = 0;

  for (let i = 0; i < spins; i++) {
    const round = playRound(def, bet, pots, rng);
    const win = round.win / bet;
    squares += win * win;
    biggest = Math.max(biggest, win);
    if (win > 0) paid++;
    if (win > 1) profit++;
    if (win > 0 && win < 1) small++;
    lines += round.base.win;
    if (round.freeSpins) {
      freeCount++;
      free += round.freeSpins.win;
    }
    if (round.hold) {
      holdCount++;
      hold += round.hold.win;
    }
    if (round.board) {
      boardCount++;
      board += round.board.win;
      rolls += round.board.turns.length;
      if (round.board.finished) finishes++;
    }
    for (const won of jackpotsIn(round)) jackpots[won.jackpot]++;
  }

  const total = spins * bet;
  const growth = Object.keys(pots).reduce((sum, id) => sum + pots[id] - seeds[id], 0);
  const mean = (lines + free + hold + board) / total;
  const swing = Math.sqrt(squares / spins - mean * mean);
  return {
    spins,
    payback: mean + growth / total,
    margin: swing / Math.sqrt(spins),
    from: { lines: lines / total, freeSpins: free / total, hold: hold / total, board: board / total, growth: growth / total },
    paysEvery: spins / paid,
    profitEvery: spins / profit,
    smallerThanBet: small / paid,
    freeSpinsEvery: spins / freeCount,
    holdEvery: spins / holdCount,
    averageFreeSpins: free / bet / freeCount,
    averageHold: hold / bet / holdCount,
    boardEvery: spins / boardCount,
    averageBoard: board / bet / boardCount,
    boardFinishes: finishes / boardCount,
    averageRolls: rolls / boardCount,
    jackpots,
    biggest,
    swing,
  };
}

/** The exact payback of line wins, by adding up every possible line instead of sampling. */
export function exactLinePayback(def: GameDefinition, strips = def.reels): number {
  const wild = def.symbols.find((s) => s.kind === 'wild');
  const chance = (reel: number, id?: string) => (id ? strips[reel].filter((s) => s === id).length / strips[reel].length : 0);
  if (wild && chance(0, wild.id) > 0) throw new Error('Only exact while the first reel has no wilds');

  let total = 0;
  for (const symbol of def.symbols) {
    for (const [n, pay] of Object.entries(symbol.pays ?? {})) {
      const count = Number(n);
      let p = 1;
      for (let reel = 0; reel < count; reel++) p *= chance(reel, symbol.id) + chance(reel, wild?.id);
      if (count < strips.length) p *= 1 - chance(count, symbol.id) - chance(count, wild?.id);
      total += p * pay;
    }
  }
  return total;
}
