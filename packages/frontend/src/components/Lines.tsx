import type { GameDefinition, LineWin } from 'engine';
import { useEffect, useState } from 'react';
import { money } from '../game/format';
import { CELL, Layout, ROW_Y, reelX } from '../game/layout';

const ALL_MS = 1400; // All winning lines together
const EACH_MS = 1200; // Then each on its own

/** Shows every winning line at once, then one after another, over and over. */
export function useLineShow(lines: LineWin[]): { shown: LineWin[]; single: LineWin | null } {
  const [step, setStep] = useState(0); // 0 is all of them

  useEffect(() => setStep(0), [lines]);
  useEffect(() => {
    if (lines.length < 2) return;
    const timer = setTimeout(() => setStep((s) => (s + 1) % (lines.length + 1)), step === 0 ? ALL_MS : EACH_MS);
    return () => clearTimeout(timer);
  }, [lines, step]);

  const single = lines.length === 1 ? lines[0] : lines[step - 1] ?? null;
  return { shown: single ? [single] : lines, single };
}

/** Is this place part of one of these wins? */
export const onLine = (def: GameDefinition, wins: LineWin[], reel: number, row: number) =>
  wins.some((w) => reel < w.count && def.lines[w.line][reel] === row);

/** Dims everything that did not win and draws the winning lines over the reels. */
export const Lines = ({ def, layout, shown, single }: { def: GameDefinition; layout: Layout; shown: LineWin[]; single: LineWin | null }) => {
  if (!shown.length) return null;
  const height = CELL * def.rows;
  return (
    <>
      <svg className="lines" viewBox={`0 0 ${layout.window} ${height}`} aria-hidden="true">
        {def.reels.map((_, reel) =>
          Array.from({ length: def.rows }, (_, row) => !onLine(def, shown, reel, row) && (
            <rect key={`${reel}-${row}`} x={reel * (layout.reel + layout.gap)} y={row * CELL} width={layout.reel} height={CELL} fill="#2d121c" opacity=".58" />
          )),
        )}
        {shown.map(({ line }) => {
          const points = def.lines[line].map((row, reel) => `${reelX(layout, reel)} ${ROW_Y[row]}`);
          const path = `M0 ${ROW_Y[def.lines[line][0]]}L${points.join('L')}L${layout.window} ${ROW_Y[def.lines[line][def.reels.length - 1]]}`;
          return <g key={line} className="line"><path d={path} stroke="#3b0f1c" strokeWidth="9" /><path d={path} stroke="var(--bulb)" strokeWidth="4.5" /></g>;
        })}
      </svg>
      {single && def.lines.length > 1 && (
        <span className="line-tag" key={single.line} aria-hidden="true">
          Line {single.line + 1}: {def.symbols.find((s) => s.id === single.symbol)?.label} ×{single.count} pay {money(single.amount)}
        </span>
      )}
    </>
  );
};
