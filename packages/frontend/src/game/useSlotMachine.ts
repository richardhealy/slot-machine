import { BoardRound, BoardStop, Bonus, countSymbol, FreeSpinRound, GameDefinition, HeldCoin, HoldRound, isSmallWin, Jackpots, LineWin, PlayerView, practiceRound, ReelSpin, Round, seedPots } from 'engine';
import { RefObject, useCallback, useEffect, useRef, useState } from 'react';
import type { ReelHandle } from '../components/Reel';
import { api } from './api';
import { money } from './format';
import { sound } from './sound';

/** `returned` is a payout no bigger than the bet: real money back, but nothing to celebrate. */
export type Phase = 'idle' | 'spinning' | 'won' | 'returned' | 'lost' | 'error';

/** The board while a trip is on. The theme tells the story of each place. */
export interface BoardShow {
  /** Where the piece stands. */
  place: number;
  rolls: number;
  die: number;
  rolling: boolean;
  /** True while the trip waits for the player to roll, or to collect at the end. */
  waiting: boolean;
  /** The place whose story is being told, and what it brought. */
  stop: number | null;
  prize: string | null;
  /** Jackpot lit up during a draw. */
  lit: string | null;
  /** Won on this trip, in cents. */
  won: number;
  ending: 'finished' | 'stopped' | null;
  /** Folded away while a bonus game plays on the reels. */
  away: boolean;
}

export interface Show {
  phase: Phase;
  message: string;
  /** The Win meter, in cents. */
  win: number;
  /** Winning lines on the reels right now. */
  lines: LineWin[];
  suspense: boolean;
  /** Size of the celebration, as a multiple of the bet. 0 for none. */
  cheer: number;
  bonus: 'free' | 'hold' | 'board' | null;
  board: BoardShow | null;
  /** A round for trying things out. No money moves. */
  practice: boolean;
  multiplier: number;
  hold: { coins: HeldCoin[]; spinning: boolean; counted: number };
  /** Big lettering across the reels. */
  banner: { title: string; detail?: string } | null;
}

/** What the casino tricks did, for the card that gives them away. */
export interface TrickLog {
  dressedUp: number;
  staged: number;
  latest: string | null;
}

const FIRST_STOP_MS = 1100; // The first reel spins at least this long
const FREE_FIRST_STOP_MS = 600;
const NEXT_STOP_MS = 300; // Gap between one reel landing and the next
const JACKPOT_POLL_MS = 8000;

const NO_HOLD = { coins: [], spinning: false, counted: 0 };
const IDLE: Show = {
  phase: 'idle', message: 'Pull the lever or press spin', win: 0, lines: [], suspense: false, cheer: 0,
  bonus: null, board: null, practice: false, multiplier: 1, hold: NO_HOLD, banner: null,
};
const NO_TRICKS: TrickLog = { dressedUp: 0, staged: 0, latest: null };

const many = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** If the reel about to stop could still complete something, says what. */
function hope(def: GameDefinition, spin: ReelSpin, reel: number): string | null {
  const landed = spin.grid.slice(0, reel);
  if (def.freeSpins) {
    const needed = Math.min(...Object.keys(def.freeSpins.awards).map(Number));
    if (countSymbol(landed, def.freeSpins.symbol) === needed - 1) return 'One more ticket for free spins…';
  }
  if (def.hold) {
    const needed = def.hold.trigger - countSymbol(landed, def.hold.symbol);
    if (needed > 0 && needed <= 2) return `${many(needed, 'more coin')} for hold and spin…`;
  }
  if (def.board && countSymbol(landed, def.board.symbol) === def.board.trigger - 1) return 'One more die to get on the board…';
  if (def.lines.length === 1 && reel === def.reels.length - 1) {
    const line = landed.map((column, i) => column[def.lines[0][i]]);
    if (line.every((s) => s === line[0])) return reel === 2 ? 'Two of a kind…' : `${reel} of a kind so far…`;
  }
  return null;
}

/** All game state and the order things happen in. The result comes from the API in one go; this plays it back. */
export function useSlotMachine(def: GameDefinition, reels: RefObject<(ReelHandle | null)[]>, tricks: boolean) {
  const [show, setShow] = useState(IDLE);
  const [player, setPlayer] = useState<PlayerView | null>(null);
  const [balance, setBalance] = useState(0);
  const [jackpots, setJackpots] = useState<Jackpots>({});
  const [chosenBet, setBet] = useState(def.defaultBet);
  const [log, setLog] = useState(NO_TRICKS);
  const hurried = useRef(false);
  const cutShort = useRef<(() => void) | null>(null);
  const goOn = useRef<(() => void) | null>(null);

  const bet = def.bets.includes(chosenBet) ? chosenBet : def.defaultBet;
  const spinning = show.phase === 'spinning';
  const broke = player !== null && !spinning && balance < Math.min(...def.bets);
  const canSpin = player !== null && !spinning && bet <= balance;

  const patch = useCallback((change: Partial<Show>) => setShow((old) => ({ ...old, ...change })), []);
  const settle = useCallback((view: PlayerView) => {
    setPlayer(view);
    setBalance(view.balance);
    setJackpots(view.jackpots);
  }, []);

  const connect = useCallback(async () => {
    try {
      settle(await api.player());
      setShow(IDLE);
    } catch (error) {
      console.error('Could not load the player:', error);
      patch({ phase: 'error', message: 'Can’t reach the casino. Is the backend running?' });
    }
  }, [patch, settle]);

  useEffect(() => void connect(), [connect]);

  // Other players feed the jackpots too, so keep them moving between spins
  useEffect(() => {
    if (spinning || !def.jackpots) return;
    const timer = setInterval(() => {
      if (!document.hidden) api.jackpots().then(setJackpots, () => undefined);
    }, JACKPOT_POLL_MS);
    return () => clearInterval(timer);
  }, [def, spinning]);

  /** Waits, unless the player asked to skip ahead. */
  const pause = (ms: number) =>
    new Promise<void>((resolve) => {
      if (hurried.current) return resolve();
      const done = () => {
        clearTimeout(timer);
        cutShort.current = null;
        resolve();
      };
      const timer = setTimeout(done, ms);
      cutShort.current = done;
    });

  /** Waits for the player to press the button on the board. */
  const press = () =>
    new Promise<void>((resolve) => {
      if (hurried.current) return resolve();
      goOn.current = () => {
        goOn.current = null;
        resolve();
      };
    });

  const drums = () => (reels.current ?? []).filter((r): r is ReelHandle => r !== null);

  /** Stops the reels from left to right, slower while something is still at stake. */
  const land = async (spin: ReelSpin, strips: string[][], message: string) => {
    const all = drums();
    for (let i = 0; i < all.length; i++) {
      const landing = { strip: strips[i], stop: spin.stops[i], coins: spin.coins[i], bet };
      if (hurried.current) {
        void all[i].stop(landing, { pace: 'instant' });
        continue;
      }
      const onHit = () => {
        sound.reelStop(i);
        for (const special of [def.freeSpins?.symbol, def.hold?.symbol, def.board?.symbol]) {
          if (special && spin.grid[i].includes(special)) sound.special(countSymbol(spin.grid.slice(0, i + 1), special));
        }
        if (i === all.length - 1) sound.stopReels();
      };
      const wish = hope(def, spin, i);
      patch({ suspense: wish !== null, message: wish ?? message });
      if (wish) sound.suspense();
      const landed = all[i].stop(landing, { pace: wish ? 'slow' : 'normal', onHit });
      await (wish || i === all.length - 1 ? landed : pause(NEXT_STOP_MS));
    }
    sound.stopReels();
    patch({ suspense: false });
  };

  const playHold = async (round: HoldRound, won: number) => {
    const rules = def.hold!;
    patch({ bonus: 'hold', message: 'Hold and spin!', lines: [], hold: { ...NO_HOLD, coins: round.start }, banner: { title: 'Hold and spin', detail: 'Coins stay. Each new coin resets the respins.' } });
    sound.fanfare();
    await pause(2300);
    patch({ banner: null });

    let coins = round.start;
    let left = rules.respins;
    for (const respin of round.respins) {
      if (hurried.current) break;
      patch({ hold: { coins, spinning: true, counted: 0 }, message: left === 1 ? 'Last respin' : `${left} respins left` });
      sound.startReels();
      await pause(850);
      sound.stopReels();
      sound.reelStop(0);
      coins = [...coins, ...respin.landed];
      left = respin.left;
      patch({ hold: { coins, spinning: false, counted: 0 } });
      if (respin.landed.length) sound.special(coins.length - rules.trigger + 1);
      await pause(respin.landed.length ? 800 : 350);
    }

    // Count the coins one by one
    coins = [...round.start, ...round.respins.flatMap((r) => r.landed)];
    patch({ message: 'Counting the coins…', hold: { coins, spinning: false, counted: 0 } });
    await pause(500);
    const jackpot = async (id: string, amount: number) => {
      patch({ banner: { title: `${def.jackpots!.find((j) => j.id === id)!.label} jackpot`, detail: money(amount) }, cheer: amount / bet });
      sound.fanfare();
      await pause(2400);
      patch({ banner: null, cheer: 0 });
    };
    for (let i = 0; i < coins.length && !hurried.current; i++) {
      won += coins[i].amount;
      patch({ win: won, hold: { coins, spinning: false, counted: i + 1 } });
      sound.count(i);
      await pause(230);
      if (coins[i].jackpot) await jackpot(coins[i].jackpot!, coins[i].amount);
    }
    if (round.fullGrid) await jackpot(round.fullGrid.jackpot, round.fullGrid.amount);
    await pause(500);
    patch({ bonus: null, hold: NO_HOLD });
  };

  const playFreeSpins = async (round: FreeSpinRound, won: number) => {
    const rules = def.freeSpins!;
    const before = won;
    patch({ bonus: 'free', multiplier: 1, lines: [], message: 'Free spins!', banner: { title: `${round.awarded} free spins`, detail: `Every win raises the multiplier, up to ×${rules.maxMultiplier}` } });
    sound.fanfare();
    await pause(2800);
    patch({ banner: null });

    let total = round.awarded;
    for (const [i, spin] of round.spins.entries()) {
      if (hurried.current) break;
      const message = `Free spin ${i + 1} of ${total}${spin.multiplier > 1 ? `, wins pay ×${spin.multiplier}` : ''}`;
      patch({ lines: [], multiplier: spin.multiplier, message });
      drums().forEach((drum, reel) => drum.start(reel * 50));
      sound.startReels();
      await pause(FREE_FIRST_STOP_MS);
      await land(spin, rules.reels, message);
      if (spin.win > 0) {
        won += spin.win;
        patch({ lines: spin.lines, win: won });
        sound.win(Math.min(4, spin.win / bet));
        await pause(1300);
      }
      if (spin.extraSpins) {
        total += spin.extraSpins;
        patch({ banner: { title: `${spin.extraSpins} more spins` } });
        sound.fanfare();
        await pause(1600);
        patch({ banner: null });
      }
      await pause(250);
    }

    if (hurried.current) {
      const last = round.spins[round.spins.length - 1];
      await land(last, rules.reels, '');
    }
    hurried.current = false;
    patch({ lines: [], win: before + round.win, banner: { title: money(round.win), detail: `from ${round.spins.length} free spins` } });
    if (round.win > 0) sound.win(round.win / bet);
    await pause(2000);
    patch({ bonus: null, multiplier: 1, banner: null });
  };

  const playBoard = async (round: BoardRound, before: number) => {
    const { places, rolls } = def.board!;
    let board: BoardShow = { place: 0, rolls, die: 6, rolling: false, waiting: false, stop: null, prize: null, lit: null, won: 0, ending: null, away: false };
    const update = (change: Partial<BoardShow>) => {
      board = { ...board, ...change };
      patch({ bonus: 'board', board, win: before + board.won });
    };

    /** Folds the board away for a bonus game on the reels, then brings it back. */
    const leaveFor = async (game: () => Promise<void>) => {
      sound.fanfare();
      await pause(1900);
      if (hurried.current) return; // The whole trip was skipped, this game with it
      update({ away: true });
      await pause(450);
      await game();
      hurried.current = false;
      update({ away: false });
      await pause(500);
    };

    const arrive = async (stop: BoardStop) => {
      const place = places[stop.place];
      const paid = `+${money(stop.win)}`;
      const won = board.won + stop.win;
      if (place.kind === 'cash') {
        update({ stop: stop.place, prize: paid, won });
        sound.win(Math.min(4, stop.win / bet));
      } else if (place.kind === 'rolls') {
        update({ stop: stop.place, prize: `+${many(place.add, 'roll')}`, rolls: board.rolls + place.add });
        sound.special(4);
      } else if (place.kind === 'move') {
        update({ stop: stop.place, prize: `${place.by > 0 ? 'Forward' : 'Back'} ${Math.abs(place.by)}` });
        if (place.by > 0) sound.special(3);
        else sound.slip();
        await pause(1500);
      } else if (stop.freeSpins) {
        update({ stop: stop.place, prize: many(stop.freeSpins.awarded, 'free spin') });
        await leaveFor(() => playFreeSpins(stop.freeSpins!, before + board.won));
        update({ prize: paid, won });
      } else if (stop.hold) {
        update({ stop: stop.place, prize: 'Hold and spin' });
        await leaveFor(() => playHold(stop.hold!, before + board.won));
        update({ prize: paid, won });
      } else if (place.kind === 'jackpots' && stop.jackpot) {
        // The lights run past every jackpot and slow down on the one that was drawn
        const ids = Object.keys(place.weights);
        const steps = ids.length * 4 + ids.indexOf(stop.jackpot.jackpot);
        update({ stop: stop.place, prize: null });
        await pause(900);
        for (let i = 0; i <= steps; i++) {
          update({ lit: ids[i % ids.length] });
          sound.hop(i);
          await pause(80 + i * 16);
        }
        update({ prize: `${def.jackpots!.find((j) => j.id === stop.jackpot!.jackpot)!.label} jackpot ${paid}`, won });
        patch({ cheer: stop.win / bet });
        sound.fanfare();
        await pause(1500);
        patch({ cheer: 0 });
      } else if (place.kind === 'finish') {
        update({ stop: stop.place, prize: paid, won });
      }
      await pause(450);
    };

    patch({ lines: [], message: 'You’re on the board!' });
    update({});
    sound.fanfare();
    await pause(700);

    for (const turn of round.turns) {
      update({ waiting: true });
      await press();
      if (hurried.current) break;
      update({ waiting: false, rolling: true, stop: null, prize: null, lit: null });
      sound.dice();
      await pause(750);
      update({ rolling: false, die: turn.die, rolls: board.rolls - 1 });
      await pause(350);
      for (const stop of turn.stops) {
        const step = Math.sign(stop.place - board.place);
        while (board.place !== stop.place && !hurried.current) {
          update({ place: board.place + step });
          sound.hop(board.place);
          await pause(step > 0 ? 240 : 150);
        }
        if (!hurried.current) await arrive(stop);
      }
      if (hurried.current) break;
    }

    // Also where a skipped trip picks up again: at the end, with everything it won
    const last = round.turns[round.turns.length - 1];
    hurried.current = false;
    update({
      place: last.stops[last.stops.length - 1].place, die: last.die, rolling: false, rolls: last.left, won: round.win, lit: null,
      ending: round.finished ? 'finished' : 'stopped', stop: null, prize: null, waiting: true,
    });
    if (round.finished) {
      patch({ cheer: Math.max(20, round.win / bet) });
      sound.fanfare();
    } else sound.partial();
    await press();
    patch({ bonus: null, board: null, cheer: 0 });
  };

  const finish = (round: Round) => {
    const small = isSmallWin(round);
    // The first casino trick: a payout smaller than the bet gets the full party anyway
    const dressedUp = tricks && small;
    if (tricks) {
      const back = `You bet ${money(bet)} and got ${money(round.win)} back. That is a loss of ${money(bet - round.win)}, played as a win.`;
      const missed = 'That near miss was staged. The spin had already lost, so the reels were picked to look close.';
      setLog((old) => ({
        dressedUp: old.dressedUp + (dressedUp ? 1 : 0),
        staged: old.staged + (round.stagedNearMiss ? 1 : 0),
        latest: dressedUp ? back : round.stagedNearMiss ? missed : null,
      }));
    }

    const multiple = round.win / bet;
    // Free spins leave other symbols on the reels, so the first lines no longer fit them
    const moved = round.freeSpins || round.board?.turns.some((t) => t.stops.some((s) => s.freeSpins));
    const lines = moved ? [] : round.base.lines;
    const result = { ...IDLE, win: round.win, lines };
    if (round.win === 0) {
      setShow({ ...result, phase: 'lost', message: 'No win this time. Spin again!' });
    } else if (multiple > 1 || dressedUp) {
      setShow({ ...result, phase: 'won', cheer: dressedUp ? 12 : multiple, message: `${multiple >= 50 ? 'Huge win! ' : multiple >= 15 ? 'Big win! ' : ''}You won ${money(round.win)}!` });
      if (!round.freeSpins && !round.board) sound.win(dressedUp ? 5 : multiple);
    } else {
      setShow({ ...result, phase: 'returned', message: small ? `${money(round.win)} back from a ${money(bet)} bet` : 'Your bet came back' });
      sound.partial();
    }
  };

  /** Plays one round. With `practice`, it is a free one that is sure to include that bonus, and nothing is won or lost. */
  const play = async (practice?: Bonus) => {
    if (practice ? spinning : !canSpin) return;
    const hello = practice ? 'Practice: nothing is won or lost' : 'Good luck!';
    hurried.current = false;
    setShow({ ...IDLE, phase: 'spinning', message: hello, practice: practice !== undefined });
    setLog((old) => ({ ...old, latest: null }));
    if (!practice) setBalance((b) => b - bet);
    drums().forEach((drum, i) => drum.start(i * 70));
    sound.startReels();

    const rehearse = async (bonus: Bonus) => ({
      round: practiceRound(def, bet, jackpots[def.id]?.[bet] ?? seedPots(def, bet), bonus, (max) => Math.floor(Math.random() * max)),
      player: null,
    });
    let result: { round: Round; player: PlayerView | null };
    try {
      [result] = await Promise.all([practice ? rehearse(practice) : api.spin({ game: def.id, bet, tricks }), pause(FIRST_STOP_MS)]);
    } catch (error) {
      console.error('Spin failed:', error);
      sound.stopReels();
      await Promise.all(drums().map((drum) => drum.stop()));
      // The bet may or may not have reached the server, so ask it for the balance
      const view = await api.player().catch(() => null);
      if (view) settle(view);
      else setBalance((b) => b + bet);
      setShow({ ...IDLE, phase: 'error', message: 'That spin didn’t go through. Try again.' });
      return;
    }

    const { round, player: after } = result;
    await land(round.base, def.reels, hello);
    let won = round.base.win;
    if (round.hold || round.freeSpins || round.board) {
      if (won > 0) {
        patch({ lines: round.base.lines, win: won, message: `${money(won)}, and there’s more…` });
        sound.win(Math.min(4, won / bet));
        await pause(1300);
      }
      if (round.hold) {
        await playHold(round.hold, won);
        won += round.hold.win;
        patch({ win: won });
        hurried.current = false;
      }
      if (round.freeSpins) {
        await playFreeSpins(round.freeSpins, won);
        won += round.freeSpins.win;
      }
      if (round.board) {
        patch({ message: 'You’re on the board!' });
        sound.win(5);
        await pause(900);
        hurried.current = false;
        await playBoard(round.board, won);
      }
    }
    if (after) {
      settle(after);
      finish(round);
    } else setShow({ ...IDLE, message: `Practice over. It would have paid ${money(round.win)}.` });
  };

  /** Jumps to the end of the bonus round. The result was decided before it started. */
  const skip = () => {
    hurried.current = true;
    cutShort.current?.();
    goOn.current?.();
  };

  const stepBet = (direction: 1 | -1) => setBet(def.bets[def.bets.indexOf(bet) + direction] ?? bet);

  const refill = async () => {
    try {
      settle(await api.refill());
      setShow(IDLE);
    } catch (error) {
      console.error('Refill failed:', error);
      await connect();
    }
  };

  return {
    ...show, spinning, broke, canSpin, bet, balance, player, log,
    pots: jackpots[def.id]?.[bet] ?? {},
    canLower: def.bets.indexOf(bet) > 0,
    canRaise: def.bets.some((b) => b > bet && b <= balance),
    spin: () => play(),
    /** Plays a free round with this bonus in it. */
    practise: (bonus: Bonus) => play(bonus),
    /** Rolls the die on the board, or collects at the end of the trip. */
    roll: () => goOn.current?.(),
    skip, stepBet, refill, connect,
    /** Clears the last result, for when the game changes. */
    reset: () => setShow(IDLE),
  };
}

export type Game = ReturnType<typeof useSlotMachine>;
