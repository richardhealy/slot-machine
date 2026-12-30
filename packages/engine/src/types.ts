// Money is always a whole number of cents, so sums never drift.

/** Returns a whole number from 0 up to, but not including, `max`. Every value must be equally likely. */
export type Rng = (max: number) => number;

export interface SymbolDef {
  id: string;
  label: string;
  /** Wilds stand in for paying symbols. Scatters and coins count anywhere and never pay on lines. */
  kind?: 'wild' | 'scatter' | 'coin';
  /** How many in a row, from the left, pay how many times the line bet. */
  pays?: Record<number, number>;
}

export interface JackpotDef {
  id: string;
  label: string;
  /** Where the pot starts again after a win, as a multiple of the bet. */
  seed: number;
  /** Part of every bet that goes into the pot, e.g. 0.005 for half a percent. */
  share: number;
}

export type CoinDef = { weight: number } & ({ times: number } | { jackpot: string });

/** A place on the board, and what landing on it does. */
export type BoardPlace =
  | { kind: 'start' }
  | { kind: 'cash'; times: number }
  | { kind: 'rolls'; add: number }
  /** Moves the piece on, or back when negative. The place it ends on counts too, so it must not be another move. */
  | { kind: 'move'; by: number }
  /** Draws one of the jackpots. Higher weights come up more often. */
  | { kind: 'jackpots'; weights: Record<string, number> }
  | { kind: 'freeSpins'; spins: number }
  /** Hold and spin, with this many coins dealt to start. */
  | { kind: 'hold'; coins: number }
  | { kind: 'finish'; times: number };

export interface BoardRules {
  symbol: string;
  /** Symbols anywhere in view that lead to the board. */
  trigger: number;
  /** Rolls of the die to start with. The trip ends when they run out, or at the finish. */
  rolls: number;
  /** From the start to the finish. Each theme tells its own story about them, in the same order. */
  places: BoardPlace[];
}

/** Everything that makes one slot game. The server plays from this and the screen draws from it. */
export interface GameDefinition {
  id: string;
  name: string;
  rows: number;
  symbols: SymbolDef[];
  /** One strip per reel. A reel stops with equal chance on every position, so odds are set by how often a symbol appears. */
  reels: string[][];
  /** Each line lists the row it crosses on every reel. 0 is the top row. */
  lines: number[][];
  /** Allowed bets for the whole spin. Each must divide evenly by the number of lines. */
  bets: number[];
  defaultBet: number;
  freeSpins?: {
    symbol: string;
    /** Scatters seen: free spins given. */
    awards: Record<number, number>;
    /** Extra spins when the scatters land again during the round. */
    retrigger: number;
    /** Strips used during the round. */
    reels: string[][];
    /** The multiplier climbs by one after every winning free spin, up to this. */
    maxMultiplier: number;
  };
  hold?: {
    symbol: string;
    /** Coins needed to start. */
    trigger: number;
    /** Respins given, and given again whenever a coin lands. */
    respins: number;
    /** Chance that an empty place catches a coin on one respin: `land[0]` in `land[1]`. */
    land: [number, number];
    coins: CoinDef[];
    /** Jackpot for filling every place. */
    fullGrid: string;
  };
  /** A board game with a die and a trail of prizes. */
  board?: BoardRules;
  jackpots?: JackpotDef[];
  /** Measured with `pnpm simulate`. The tests fail if these stop being true. */
  stats: {
    payback: number;
    paysEvery: number;
    /** One spin in `every` gets onto the board, and this share of trips reaches the finish. */
    board?: { every: number; finishes: number };
  };
}

export interface Coin {
  /** Worth this many times the bet. Absent on jackpot coins. */
  times?: number;
  jackpot?: string;
}

export interface LineWin {
  line: number;
  symbol: string;
  count: number;
  amount: number;
}

/** One stop of the reels. */
export interface ReelSpin {
  /** Strip position in the top row of each reel. */
  stops: number[];
  /** grid[reel][row] */
  grid: string[][];
  /** Value of each coin in view, laid out like the grid. */
  coins: (Coin | null)[][];
  lines: LineWin[];
  multiplier: number;
  win: number;
}

export interface HeldCoin extends Coin {
  reel: number;
  row: number;
  /** What it paid, in cents. */
  amount: number;
}

export interface HoldRound {
  start: HeldCoin[];
  respins: { landed: HeldCoin[]; left: number }[];
  /** Paid on top of the coins when the grid fills up. */
  fullGrid?: { jackpot: string; amount: number };
  win: number;
}

export interface FreeSpinRound {
  awarded: number;
  spins: (ReelSpin & { extraSpins: number })[];
  win: number;
}

/** Somewhere the piece stopped, and what that brought. */
export interface BoardStop {
  place: number;
  rolls?: number;
  jackpot?: { jackpot: string; amount: number };
  freeSpins?: FreeSpinRound;
  hold?: HoldRound;
  win: number;
}

export interface BoardTurn {
  die: number;
  /** Where the die led. There is a second stop when the first one moved the piece. */
  stops: BoardStop[];
  /** Rolls left after this one. */
  left: number;
}

export interface BoardRound {
  turns: BoardTurn[];
  finished: boolean;
  win: number;
}

/** Everything one bet led to, decided in one go. The screen only plays it back. */
export interface Round {
  game: string;
  bet: number;
  base: ReelSpin;
  hold?: HoldRound;
  freeSpins?: FreeSpinRound;
  board?: BoardRound;
  win: number;
  /** True when a losing spin was swapped for a more exciting-looking losing spin. See tricks.ts. */
  stagedNearMiss?: boolean;
}

/** Jackpot id: current value in cents. May hold fractions of a cent until it is paid. */
export type Pots = Record<string, number>;
