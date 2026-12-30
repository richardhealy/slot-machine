import { RefObject, useCallback, useState } from 'react';
import type { ReelHandle } from '../components/Reel';
import { BET_STEPS, STARTING_BALANCE, STARTING_BET, SYMBOLS } from './config';

export type Phase = 'idle' | 'spinning' | 'won' | 'lost' | 'error';

interface SpinResponse {
  positions: number[];
  winAmount: number;
}

const FIRST_STOP_MS = 1100; // The first reel spins at least this long
const NEXT_STOP_MS = 380; // Gap between one reel landing and the next
const SUSPENSE_MS = 700; // Extra wait on the last reel when the others match

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function requestSpin(bet: number): Promise<SpinResponse> {
  const response = await fetch('/api/spin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bet }),
  });
  if (!response.ok) throw new Error(`Spin request failed (${response.status})`);
  return response.json();
}

/** All game state and the spin sequence. Knows nothing about how things look. */
export function useSlotMachine(reels: RefObject<(ReelHandle | null)[]>) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [balance, setBalance] = useState(STARTING_BALANCE);
  const [bet, setBet] = useState(STARTING_BET);
  const [lastWin, setLastWin] = useState(0);
  const [winningSymbol, setWinningSymbol] = useState<number | null>(null);
  const [suspense, setSuspense] = useState(false);

  const spinning = phase === 'spinning';
  const canSpin = !spinning && bet >= 1 && bet <= balance;

  const spin = useCallback(async () => {
    if (!canSpin) return;
    const drums = (reels.current ?? []).filter((r): r is ReelHandle => r !== null);

    setPhase('spinning');
    setLastWin(0);
    setWinningSymbol(null);
    setBalance((b) => b - bet);
    drums.forEach((drum, i) => drum.start(i * 90));

    try {
      const [{ positions, winAmount }] = await Promise.all([requestSpin(bet), wait(FIRST_STOP_MS)]);

      for (let i = 0; i < drums.length; i++) {
        const last = i === drums.length - 1;
        if (last && positions.slice(0, i).every((p) => p === positions[0])) {
          setSuspense(true);
          await wait(SUSPENSE_MS);
        }
        const landed = drums[i].stop(positions[i]);
        await (last ? landed : wait(NEXT_STOP_MS));
      }

      setBalance((b) => b + winAmount);
      setLastWin(winAmount);
      setWinningSymbol(winAmount > 0 ? positions[0] : null);
      setPhase(winAmount > 0 ? 'won' : 'lost');
    } catch (error) {
      console.error('Spin failed:', error);
      await Promise.all(drums.map((drum) => drum.stop()));
      setBalance((b) => b + bet); // No result, so the bet goes back
      setPhase('error');
    } finally {
      setSuspense(false);
    }
  }, [bet, canSpin, reels]);

  const stepBet = useCallback((direction: 1 | -1) => {
    setBet((current) => {
      const steps = direction === 1 ? BET_STEPS : [...BET_STEPS].reverse();
      return steps.find((s) => (s - current) * direction > 0) ?? current;
    });
  }, []);

  const refill = useCallback(() => {
    setBalance(STARTING_BALANCE);
    setBet(STARTING_BET);
    setPhase('idle');
  }, []);

  return {
    phase, spinning, suspense, balance, bet, lastWin, winningSymbol, canSpin,
    /** Payout multiple of the last win, for scaling the celebration. */
    winMultiple: winningSymbol === null ? 0 : SYMBOLS[winningSymbol].value,
    spin, setBet, stepBet, refill,
  };
}
