import { evaluateLines, GameDefinition, gridAt } from 'engine';
import { MutableRefObject, useMemo, useRef } from 'react';
import { money } from '../game/format';
import { layoutOf } from '../game/layout';
import type { Game } from '../game/useSlotMachine';
import type { Theme } from '../themes';
import { Cabinet } from './Cabinet';
import { CoinBurst } from './CoinBurst';
import { Counter } from './Counter';
import { HoldBoard } from './HoldBoard';
import { Lever } from './Lever';
import { Lines, onLine, useLineShow } from './Lines';
import { Reel, ReelHandle } from './Reel';
import { SymbolArt } from './SymbolArt';
import './SlotMachine.css';

/** Somewhere to stand before the first spin that does not look like a win or a bonus. */
function quietStops(def: GameDefinition): number[] {
  const special = [def.freeSpins?.symbol, def.hold?.symbol, def.board?.symbol];
  for (;;) {
    const stops = def.reels.map((strip) => Math.floor(Math.random() * strip.length));
    const grid = gridAt(def.reels, stops, def.rows);
    if (!evaluateLines(def, grid, def.defaultBet).length && !grid.flat().some((s) => special.includes(s))) return stops;
  }
}

interface SlotMachineProps {
  def: GameDefinition;
  theme: Theme;
  game: Game;
  reels: MutableRefObject<(ReelHandle | null)[]>;
}

const SlotMachine = ({ def, theme, game, reels }: SlotMachineProps) => {
  const machine = useRef<HTMLDivElement>(null);
  const layout = layoutOf(def);
  const firstStops = useMemo(() => quietStops(def), [def]);
  const { shown, single } = useLineShow(game.lines);
  const { phase, spinning, bonus, bet, pots } = game;
  const offline = game.player === null && phase === 'error';

  const overBet = !spinning && !game.broke && game.player !== null && bet > game.balance;
  const message = game.broke ? 'Out of credit. Refill to keep playing.' : overBet ? 'That bet is more than your balance.' : game.message;
  const button = offline ? 'Retry' : game.broke ? 'Refill' : bonus ? 'Skip' : 'Spin';
  const press = offline ? game.connect : game.broke ? game.refill : bonus ? game.skip : game.spin;

  return (
    <div className="machine" ref={machine} data-phase={phase} data-bonus={bonus ?? undefined} data-game={def.id}>
      <Lever spinning={spinning} disabled={!game.canSpin} onPull={game.spin} />
      <Cabinet theme={theme} layout={layout} excited={game.cheer > 0 || game.suspense || bonus !== null} />

      {def.jackpots && (
        <dl className="jackpots">
          {[...def.jackpots].reverse().map((j) => (
            <div key={j.id} className={`jackpot ${j.id}`}>
              <dt>{j.label}</dt>
              <dd>${((pots[j.id] ?? j.seed * bet) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className="status" role="status">{message}</p>

      <div className="reels" key={def.id}>
        {def.reels.map((strip, i) => (
          <Reel
            key={i}
            ref={(handle) => (reels.current[i] = handle)}
            strip={strip}
            firstStop={firstStops[i]}
            wonRows={shown.length ? Array.from({ length: def.rows }, (_, row) => row).filter((row) => onLine(def, shown, i, row)) : []}
          />
        ))}
        {def.lines.length === 1 && <div className="payline" />}
        <Lines def={def} layout={layout} shown={shown} single={single} />
        {bonus === 'hold' && <HoldBoard def={def} hold={game.hold} bet={bet} />}
        {game.banner && (
          <div className="banner" key={game.banner.title}>
            <strong>{game.banner.title}</strong>
            {game.banner.detail && <span>{game.banner.detail}</span>}
          </div>
        )}
        <div className="glass" />
      </div>
      {bonus === 'free' && <span className="multiplier" key={game.multiplier} aria-hidden="true">×{game.multiplier}</span>}

      <div className="counters">
        <Counter label="Balance" value={game.balance} digits={6} />
        <Counter label={game.practice ? 'Practice win' : 'Win'} value={game.win} digits={5} />
      </div>

      <form
        className="deck"
        onSubmit={(e) => {
          e.preventDefault();
          void press();
        }}
      >
        <button type="button" className="key" aria-label="Lower bet" disabled={spinning || !game.canLower} onClick={() => game.stepBet(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19" /></svg>
        </button>
        <p className="bet"><span>Bet</span> <output aria-live="polite">{money(bet)}</output></p>
        <button type="button" className="key" aria-label="Raise bet" disabled={spinning || !game.canRaise} onClick={() => game.stepBet(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19M12 5V19" /></svg>
        </button>
        <button type="submit" className="spin" disabled={button === 'Spin' && !game.canSpin}>{button}</button>
      </form>

      {!def.jackpots && (
        <ul className="paytable" aria-label="A full row pays">
          <li className="paytable-title" aria-hidden="true">Match {def.reels.length}</li>
          {def.symbols.map((symbol) => {
            const pay = symbol.pays?.[def.reels.length];
            return pay && (
              <li key={symbol.id} className={single?.symbol === symbol.id && single.count === def.reels.length ? 'hit' : undefined} aria-label={`${symbol.label} pay ${pay} times your bet`}>
                <SymbolArt id={symbol.id} />
                <span aria-hidden="true">×{pay}</span>
              </li>
            );
          })}
        </ul>
      )}

      <CoinBurst multiple={game.cheer} width={478 + layout.extra} origin={machine} />
    </div>
  );
};

export default SlotMachine;
