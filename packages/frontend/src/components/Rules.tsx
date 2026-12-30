import type { GameDefinition, PlayerView } from 'engine';
import { useEffect, useRef } from 'react';
import { money } from '../game/format';
import { SymbolArt } from './SymbolArt';

interface RulesProps {
  def: GameDefinition;
  bet: number;
  player: PlayerView | null;
  open: boolean;
  onClose: () => void;
}

/** A small map of one line across the reels. */
const LineMap = ({ rows, line }: { rows: number; line: number[] }) => (
  <svg viewBox={`0 0 ${line.length * 10} ${rows * 10}`} aria-hidden="true">
    {line.flatMap((on, reel) => Array.from({ length: rows }, (_, row) => (
      <rect key={`${reel}-${row}`} x={reel * 10 + 0.75} y={row * 10 + 0.75} width="8.5" height="8.5" rx="2" className={row === on ? 'on' : undefined} />
    )))}
  </svg>
);

/** Everything the game file knows, written out for players: pays at the current bet, bonuses, lines and true odds. */
export const Rules = ({ def, bet, player, open, onClose }: RulesProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const { freeSpins, hold, jackpots } = def;
  const lineBet = bet / def.lines.length;
  const wild = def.symbols.find((s) => s.kind === 'wild');

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open) dialog.current?.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className="rules"
      aria-labelledby="rules-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="rules-page">
        <header>
          <h2 id="rules-title">Pays and odds</h2>
          <button type="button" onClick={onClose}>Close</button>
        </header>

        <section>
          <h3>At a {money(bet)} bet</h3>
          <ul className="pays">
            {def.symbols.filter((s) => s.pays).map((s) => (
              <li key={s.id}>
                <SymbolArt id={s.id} />
                <dl aria-label={s.label}>
                  {Object.entries(s.pays!).reverse().map(([count, pay]) => (
                    <div key={count}><dt>{count}</dt><dd>{money(pay * lineBet)}</dd></div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          <p>Matches count from the left reel without gaps. Each line pays its best win, and all lines are added up.</p>
        </section>

        {(wild || freeSpins || hold) && (
          <section className="specials">
            {wild && <div><SymbolArt id={wild.id} /><p><b>Wild</b> stands in for any symbol above.</p></div>}
            {freeSpins && (
              <div>
                <SymbolArt id={freeSpins.symbol} />
                <p>
                  <b>Free spins.</b> {Object.entries(freeSpins.awards).map(([n, spins]) => `${n} tickets give ${spins}`).join(', ')}. Each win raises the multiplier by one, up to ×{freeSpins.maxMultiplier}. {Math.min(...Object.keys(freeSpins.awards).map(Number))} or more tickets during the round add {freeSpins.retrigger} spins.
                </p>
              </div>
            )}
            {hold && (
              <div>
                <SymbolArt id={hold.symbol} />
                <p>
                  <b>Hold and spin.</b> {hold.trigger} or more coins lock in place and you get {hold.respins} respins. Every new coin starts the count again. Then all coins pay, and a full board wins the {jackpots?.find((j) => j.id === hold.fullGrid)?.label} jackpot.
                </p>
              </div>
            )}
          </section>
        )}

        {jackpots && (
          <section>
            <h3>Jackpots</h3>
            <p>Every bet adds {(jackpots.reduce((sum, j) => sum + j.share, 0) * 100).toFixed(1)}% to the {jackpots.length} jackpots. Each bet size has its own set, shared by everyone who plays it.</p>
          </section>
        )}

        {def.lines.length > 1 && (
          <section>
            <h3>{def.lines.length} lines, all played every spin</h3>
            <ol className="line-maps">{def.lines.map((line, i) => <li key={i} aria-label={`Line ${i + 1}`}><LineMap rows={def.rows} line={line} /></li>)}</ol>
          </section>
        )}

        <section>
          <h3>The odds</h3>
          <p>
            Over millions of spins this machine pays back <b>{(def.stats.payback * 100).toFixed(1)}%</b> of what is bet, so {money(10000)} in bets comes back as about {money(Math.round(def.stats.payback * 100) * 100)}. One spin in {def.stats.paysEvery.toFixed(1)} pays something. The odds are the same on every spin and never depend on what came before.
          </p>
          {player && player.spins > 0 && (
            <p>
              So far you have bet {money(player.wagered)} over {player.spins} {player.spins === 1 ? 'spin' : 'spins'} and got {money(player.won)} back: {money(Math.abs(player.won - player.wagered))} {player.won >= player.wagered ? 'up' : 'down'}.
            </p>
          )}
        </section>

        <section>
          <h3>Casino tricks</h3>
          <p>
            Real machines celebrate payouts smaller than the bet, and show losing spins with the big prize just out of reach. Both make losing feel like nearly winning. Here they are off: small payouts are shown as money back, and near misses only happen by chance. Switch the tricks on to see them at work, with a card that points out each one. They change the show, never the odds.
          </p>
        </section>
        <p className="play-money">Play money only. Nothing here can be bought or cashed out.</p>
      </div>
    </dialog>
  );
};
