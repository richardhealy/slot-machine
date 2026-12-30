import { playRound, seedPots } from './play';
import { stageNearMiss } from './tricks';
import type { GameDefinition, Pots, Rng, Round } from './types';

export const STARTING_BALANCE = 100_000; // $1,000
const FORGET_AFTER_MS = 60 * 24 * 60 * 60 * 1000;

export interface Session {
  balance: number;
  spins: number;
  wagered: number;
  won: number;
  lastSeen: number;
}

/** Jackpots by game, then by bet size. Every bet size has its own pots, so bigger bets play for more. */
export type Jackpots = Record<string, Record<number, Pots>>;

export interface CasinoState {
  sessions: Record<string, Session>;
  jackpots: Jackpots;
}

export interface PlayerView {
  balance: number;
  spins: number;
  wagered: number;
  won: number;
  jackpots: Jackpots;
}

export interface SpinRequest {
  game: string;
  bet: number;
  /** Lets the machine stage near misses. See tricks.ts. */
  tricks?: boolean;
}

/** A request that cannot be played, with a message that is safe to show. */
export class CasinoError extends Error {
  constructor(readonly code: 'unknown-game' | 'bad-bet' | 'low-balance' | 'not-broke', message: string) {
    super(message);
  }
}

/**
 * The house: balances, bets and shared jackpots. It has no idea about HTTP or storage, so the
 * backend and the serverless demo run exactly the same code.
 */
export class Casino {
  constructor(
    private readonly games: GameDefinition[],
    private readonly rng: Rng,
    readonly state: CasinoState = { sessions: {}, jackpots: {} },
    private readonly now: () => number = Date.now,
  ) {
    for (const [id, s] of Object.entries(state.sessions)) if (now() - s.lastSeen > FORGET_AFTER_MS) delete state.sessions[id];
    for (const game of games) {
      if (!game.jackpots) continue;
      const pots = (state.jackpots[game.id] ??= {});
      for (const bet of game.bets) pots[bet] = { ...seedPots(game, bet), ...pots[bet] };
    }
  }

  has(id: string): boolean {
    return Object.prototype.hasOwnProperty.call(this.state.sessions, id);
  }

  /** The player's session. A new one is only stored once `spin` keeps it. */
  private session(id: string): Session {
    return this.has(id) ? this.state.sessions[id] : { balance: STARTING_BALANCE, spins: 0, wagered: 0, won: 0, lastSeen: 0 };
  }

  view(id: string): PlayerView {
    const { balance, spins, wagered, won } = this.session(id);
    return { balance, spins, wagered, won, jackpots: this.state.jackpots };
  }

  spin(id: string, request: SpinRequest): { round: Round; player: PlayerView } {
    const game = this.games.find((g) => g.id === request.game);
    if (!game) throw new CasinoError('unknown-game', 'There is no such game.');
    if (!game.bets.includes(request.bet)) throw new CasinoError('bad-bet', 'That bet is not allowed.');
    const session = this.session(id);
    if (session.balance < request.bet) throw new CasinoError('low-balance', 'That bet is more than your balance.');

    this.state.sessions[id] = session;
    session.lastSeen = this.now();
    const paid = playRound(game, request.bet, this.state.jackpots[game.id]?.[request.bet] ?? {}, this.rng);
    session.balance += paid.win - request.bet;
    session.spins++;
    session.wagered += request.bet;
    session.won += paid.win;
    // The money is settled by now, so this can only change the picture
    const round = request.tricks ? stageNearMiss(game, paid, this.rng) : paid;
    return { round, player: this.view(id) };
  }

  /** Play money runs out; this starts the player over. Only for someone who cannot afford any bet. */
  refill(id: string): PlayerView {
    const session = this.session(id);
    if (session.balance >= Math.min(...this.games.flatMap((g) => g.bets))) throw new CasinoError('not-broke', 'You still have enough to play.');
    session.balance = STARTING_BALANCE;
    return this.view(id);
  }
}
