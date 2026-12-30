import type { BoardRound, BoardStop, Coin, FreeSpinRound, GameDefinition, HeldCoin, HoldRound, LineWin, Pots, ReelSpin, Rng, Round, SymbolDef } from './types';

const indexes = new WeakMap<GameDefinition, { byId: Map<string, SymbolDef>; wild?: SymbolDef }>();

function indexOf(def: GameDefinition) {
  let index = indexes.get(def);
  if (!index) {
    index = { byId: new Map(def.symbols.map((s) => [s.id, s])), wild: def.symbols.find((s) => s.kind === 'wild') };
    indexes.set(def, index);
  }
  return index;
}

/** Reads the symbols in view from where each reel stopped. */
export function gridAt(strips: string[][], stops: number[], rows: number): string[][] {
  return strips.map((strip, reel) => Array.from({ length: rows }, (_, row) => strip[(stops[reel] + row) % strip.length]));
}

export function countSymbol(grid: string[][], symbol: string): number {
  let n = 0;
  for (const column of grid) for (const s of column) if (s === symbol) n++;
  return n;
}

/** Finds the best win on every line. Wins run from the left without gaps. */
export function evaluateLines(def: GameDefinition, grid: string[][], bet: number, multiplier = 1): LineWin[] {
  const { byId, wild } = indexOf(def);
  const lineBet = bet / def.lines.length;
  const wins: LineWin[] = [];

  def.lines.forEach((rows, line) => {
    let symbol: string | undefined; // First symbol on the line that is not wild
    let wilds = 0; // Unbroken wilds at the start of the line
    let count = 0;
    for (let reel = 0; reel < rows.length; reel++) {
      const here = grid[reel][rows[reel]];
      if (here !== wild?.id) {
        if (symbol === undefined) symbol = here;
        else if (here !== symbol) break;
      } else if (symbol === undefined) wilds++;
      count++;
    }

    const options: [string, number][] = [];
    if (symbol !== undefined) options.push([symbol, count]);
    if (wild && wilds > 0) options.push([wild.id, wilds]);

    let best: LineWin | undefined;
    for (const [id, n] of options) {
      const pay = byId.get(id)?.pays?.[n] ?? 0;
      const amount = pay * lineBet * multiplier;
      if (amount > (best?.amount ?? 0)) best = { line, symbol: id, count: n, amount };
    }
    if (best) wins.push(best);
  });
  return wins;
}

/** Picks one item by weight. */
function draw<T extends { weight: number }>(items: T[], rng: Rng): T {
  let pick = rng(items.reduce((sum, item) => sum + item.weight, 0));
  for (const item of items) {
    pick -= item.weight;
    if (pick < 0) return item;
  }
  throw new Error('There is nothing to draw from');
}

function drawCoin(def: GameDefinition, rng: Rng): Coin {
  const coin = draw(def.hold!.coins, rng);
  return 'times' in coin ? { times: coin.times } : { jackpot: coin.jackpot };
}

function spinReels(def: GameDefinition, strips: string[][], bet: number, multiplier: number, rng: Rng): ReelSpin {
  const stops = strips.map((strip) => rng(strip.length));
  return readSpin(def, strips, stops, bet, multiplier, () => drawCoin(def, rng));
}

/** Works out what a set of stops pays. */
export function readSpin(def: GameDefinition, strips: string[][], stops: number[], bet: number, multiplier: number, coin: () => Coin): ReelSpin {
  const grid = gridAt(strips, stops, def.rows);
  const lines = evaluateLines(def, grid, bet, multiplier);
  return {
    stops,
    grid,
    coins: grid.map((column) => column.map((s) => (def.hold && s === def.hold.symbol ? coin() : null))),
    lines,
    multiplier,
    win: lines.reduce((sum, l) => sum + l.amount, 0),
  };
}

/** Empties a pot into a whole number of cents and starts it again. */
function payJackpot(def: GameDefinition, id: string, bet: number, pots: Pots): number {
  const amount = Math.floor(pots[id]);
  pots[id] = def.jackpots!.find((j) => j.id === id)!.seed * bet + (pots[id] - amount);
  return amount;
}

type PlacedCoin = Coin & { reel: number; row: number };

const coinsInView = (spin: ReelSpin): PlacedCoin[] =>
  spin.coins.flatMap((column, reel) => column.flatMap((coin, row) => (coin ? [{ ...coin, reel, row }] : [])));

/** Coins in random places, for a hold and spin that did not start on the reels. */
function dealCoins(def: GameDefinition, count: number, rng: Rng): PlacedCoin[] {
  const free = def.reels.flatMap((_, reel) => Array.from({ length: def.rows }, (_, row) => ({ reel, row })));
  return Array.from({ length: count }, () => ({ ...drawCoin(def, rng), ...free.splice(rng(free.length), 1)[0] }));
}

function playHold(def: GameDefinition, coins: PlacedCoin[], bet: number, pots: Pots, rng: Rng): HoldRound {
  const { hold, rows, reels } = def as GameDefinition & { hold: NonNullable<GameDefinition['hold']> };
  const taken = new Set<number>();
  const place = (coin: Coin, reel: number, row: number): HeldCoin => {
    taken.add(reel * rows + row);
    return { ...coin, reel, row, amount: coin.jackpot ? payJackpot(def, coin.jackpot, bet, pots) : coin.times! * bet };
  };

  const start = coins.map(({ reel, row, ...coin }) => place(coin, reel, row));

  const respins: HoldRound['respins'] = [];
  const places = reels.length * rows;
  let left = hold.respins;
  while (left > 0 && taken.size < places) {
    const landed: HeldCoin[] = [];
    for (let i = 0; i < places; i++) {
      if (taken.has(i) || rng(hold.land[1]) >= hold.land[0]) continue;
      landed.push(place(drawCoin(def, rng), Math.floor(i / rows), i % rows));
    }
    left = landed.length ? hold.respins : left - 1;
    respins.push({ landed, left });
  }

  const all = [...start, ...respins.flatMap((r) => r.landed)];
  const fullGrid = taken.size === places ? { jackpot: hold.fullGrid, amount: payJackpot(def, hold.fullGrid, bet, pots) } : undefined;
  return { start, respins, fullGrid, win: all.reduce((sum, c) => sum + c.amount, 0) + (fullGrid?.amount ?? 0) };
}

const MAX_FREE_SPINS = 100; // Stops a freak run of retriggers

function playFreeSpins(def: GameDefinition, awarded: number, bet: number, rng: Rng): FreeSpinRound {
  const rules = def.freeSpins!;
  const spins: FreeSpinRound['spins'] = [];
  let left = awarded;
  let multiplier = 1;
  while (left > 0 && spins.length < MAX_FREE_SPINS) {
    left--;
    const spin = spinReels(def, rules.reels, bet, multiplier, rng);
    const extraSpins = rules.awards[countSymbol(spin.grid, rules.symbol)] ? rules.retrigger : 0;
    left += extraSpins;
    spins.push({ ...spin, extraSpins });
    if (spin.win > 0) multiplier = Math.min(rules.maxMultiplier, multiplier + 1);
  }
  return { awarded, spins, win: spins.reduce((sum, s) => sum + s.win, 0) };
}

const MAX_ROLLS = 60; // Stops a freak run of extra rolls

/** Rolls the die until the rolls run out or the piece reaches the finish. */
function playBoard(def: GameDefinition, bet: number, pots: Pots, rng: Rng): BoardRound {
  const { places, rolls } = def.board!;
  const finish = places.length - 1;
  const turns: BoardRound['turns'] = [];
  let at = 0;
  let left = rolls;

  const stopAt = (index: number): BoardStop => {
    const place = places[index];
    const stop: BoardStop = { place: index, win: 0 };
    if (place.kind === 'cash' || place.kind === 'finish') stop.win = place.times * bet;
    if (place.kind === 'rolls') stop.rolls = place.add;
    if (place.kind === 'freeSpins') {
      stop.freeSpins = playFreeSpins(def, place.spins, bet, rng);
      stop.win = stop.freeSpins.win;
    }
    if (place.kind === 'hold') {
      stop.hold = playHold(def, dealCoins(def, place.coins, rng), bet, pots, rng);
      stop.win = stop.hold.win;
    }
    if (place.kind === 'jackpots') {
      const { jackpot } = draw(Object.entries(place.weights).map(([jackpot, weight]) => ({ jackpot, weight })), rng);
      stop.jackpot = { jackpot, amount: payJackpot(def, jackpot, bet, pots) };
      stop.win = stop.jackpot.amount;
    }
    return stop;
  };

  while (left > 0 && at < finish && turns.length < MAX_ROLLS) {
    const die = rng(6) + 1;
    at = Math.min(finish, at + die);
    const stops = [stopAt(at)];
    const place = places[at];
    if (place.kind === 'move') {
      at += place.by;
      stops.push(stopAt(at));
    }
    left += stops.reduce((sum, s) => sum + (s.rolls ?? 0), 0) - 1;
    turns.push({ die, stops, left });
  }
  return { turns, finished: at === finish, win: turns.reduce((sum, t) => sum + t.stops.reduce((n, s) => n + s.win, 0), 0) };
}

/** Every jackpot a round paid, wherever it was won. */
export function jackpotsIn(round: Round): { jackpot: string; amount: number }[] {
  const stops = round.board?.turns.flatMap((t) => t.stops) ?? [];
  const holds = [round.hold, ...stops.map((s) => s.hold)].filter((h): h is HoldRound => h !== undefined);
  return [
    ...holds.flatMap((h) => [
      ...[...h.start, ...h.respins.flatMap((r) => r.landed)].flatMap((c) => (c.jackpot ? [{ jackpot: c.jackpot, amount: c.amount }] : [])),
      ...(h.fullGrid ? [h.fullGrid] : []),
    ]),
    ...stops.flatMap((s) => (s.jackpot ? [s.jackpot] : [])),
  ];
}

/** Fresh jackpots for one bet size. */
export const seedPots = (def: GameDefinition, bet: number): Pots =>
  Object.fromEntries((def.jackpots ?? []).map((j) => [j.id, j.seed * bet]));

/** Plays one paid spin with every bonus it leads to. Adds to `pots`, and empties the ones that are won. */
export function playRound(def: GameDefinition, bet: number, pots: Pots, rng: Rng): Round {
  for (const j of def.jackpots ?? []) pots[j.id] += j.share * bet;

  const base = spinReels(def, def.reels, bet, 1, rng);
  const round: Round = { game: def.id, bet, base, win: base.win };

  if (def.hold && countSymbol(base.grid, def.hold.symbol) >= def.hold.trigger) {
    round.hold = playHold(def, coinsInView(base), bet, pots, rng);
    round.win += round.hold.win;
  }
  const free = def.freeSpins?.awards[countSymbol(base.grid, def.freeSpins.symbol)];
  if (free) {
    round.freeSpins = playFreeSpins(def, free, bet, rng);
    round.win += round.freeSpins.win;
  }
  if (def.board && countSymbol(base.grid, def.board.symbol) >= def.board.trigger) {
    round.board = playBoard(def, bet, pots, rng);
    round.win += round.board.win;
  }
  return round;
}

export type Bonus = 'hold' | 'freeSpins' | 'board';

/** A round that is sure to include `bonus`, for trying it out. It is an ordinary round, found by playing until one turns up. */
export function practiceRound(def: GameDefinition, bet: number, pots: Pots, bonus: Bonus, rng: Rng): Round {
  if (!def[bonus]) throw new Error(`${def.name} has no such bonus`);
  for (;;) {
    const round = playRound(def, bet, { ...pots }, rng);
    if (round[bonus]) return round;
  }
}
