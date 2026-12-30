import type { GameDefinition } from 'engine';
import type { Show } from '../game/useSlotMachine';
import { SymbolArt } from './SymbolArt';

/** Covers the reels during hold and spin: caught coins stay put while the empty places keep spinning. */
export const HoldBoard = ({ def, hold, bet }: { def: GameDefinition; hold: Show['hold']; bet: number }) => (
  <div className="hold-board">
    {def.reels.map((_, reel) => (
      <div key={reel} className="hold-reel">
        {Array.from({ length: def.rows }, (_, row) => {
          const index = hold.coins.findIndex((c) => c.reel === reel && c.row === row);
          const state = index < 0 ? (hold.spinning ? 'spinning' : 'empty') : index < hold.counted ? 'counted' : 'held';
          return (
            <div key={row} className={`hold-place ${state}`} style={{ animationDelay: `${((reel * 7 + row * 3) % 5) * -0.05}s` }}>
              {index >= 0 && <SymbolArt id={def.hold!.symbol} coin={hold.coins[index]} bet={bet} />}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);
