import { useRef } from 'react';
import { REEL_COUNT, SYMBOLS } from '../game/config';
import { useSlotMachine } from '../game/useSlotMachine';
import type { Theme } from '../themes';
import { Cabinet } from './Cabinet';
import { CoinBurst } from './CoinBurst';
import { Counter } from './Counter';
import { Lever } from './Lever';
import { Reel, ReelHandle } from './Reel';
import { SymbolArt } from './SymbolArt';
import './SlotMachine.css';

type Game = ReturnType<typeof useSlotMachine>;

function statusText({ phase, suspense, balance, bet, lastWin, winMultiple }: Game): string {
  if (phase === 'spinning') return suspense ? 'Two of a kind…' : 'Good luck!';
  if (phase === 'won') return `${winMultiple >= 100 ? 'Jackpot! ' : ''}You won $${lastWin.toLocaleString('en-US')}!`;
  if (phase === 'error') return 'Spin failed. Your bet was returned.';
  if (balance < 1) return 'Out of credit. Refill to keep playing.';
  if (bet > balance) return 'That bet is more than your balance.';
  if (phase === 'lost') return 'No match this time. Spin again!';
  return 'Pull the lever or press spin';
}

const SlotMachine = ({ theme }: { theme: Theme }) => {
  const machine = useRef<HTMLDivElement>(null);
  const reels = useRef<(ReelHandle | null)[]>([]);
  const game = useSlotMachine(reels);
  const { phase, spinning, suspense, balance, bet, lastWin, winningSymbol, winMultiple, canSpin } = game;
  const won = phase === 'won';
  const broke = balance < 1 && !spinning;

  return (
    <div className="machine" ref={machine} data-phase={phase}>
      <Lever spinning={spinning} disabled={!canSpin} onPull={game.spin} />
      <Cabinet theme={theme} excited={won || suspense} />

      <p className="status" role="status">{statusText(game)}</p>

      <div className="reels">
        {Array.from({ length: REEL_COUNT }, (_, i) => (
          <Reel key={i} ref={(handle) => (reels.current[i] = handle)} won={won} firstSymbol={(4 + i) % SYMBOLS.length} />
        ))}
        <div className="payline" />
        <div className="glass" />
      </div>

      <div className="counters">
        <Counter label="Balance" value={balance} />
        <Counter label="Win" value={lastWin} />
      </div>

      <form
        className="deck"
        onSubmit={(e) => {
          e.preventDefault();
          if (broke) game.refill();
          else game.spin();
        }}
      >
        <button type="button" className="key" aria-label="Lower bet" disabled={spinning || bet <= 1} onClick={() => game.stepBet(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19" /></svg>
        </button>
        <label className="bet">
          <span>Bet</span>
          <input
            type="text"
            inputMode="numeric"
            value={bet || ''}
            disabled={spinning}
            onChange={(e) => game.setBet(Number(e.target.value.replace(/\D/g, '').slice(0, 5)))}
            onBlur={() => game.setBet((b) => Math.max(1, b))}
          />
        </label>
        <button type="button" className="key" aria-label="Raise bet" disabled={spinning || bet >= balance} onClick={() => game.stepBet(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19M12 5V19" /></svg>
        </button>
        <button type="submit" className="spin" disabled={!canSpin && !broke}>{broke ? 'Refill' : 'Spin'}</button>
      </form>

      <ul className="paytable" aria-label="Three matching symbols on the centre line pay">
        <li className="paytable-title" aria-hidden="true">Match three</li>
        {SYMBOLS.map((symbol, i) => (
          <li key={symbol.id} className={won && winningSymbol === i ? 'hit' : undefined} aria-label={`${symbol.label} pay ${symbol.value} times your bet`}>
            <SymbolArt id={symbol.id} />
            <span aria-hidden="true">×{symbol.value}</span>
          </li>
        ))}
      </ul>

      <CoinBurst multiple={won ? winMultiple : 0} origin={machine} />
    </div>
  );
};

export default SlotMachine;
