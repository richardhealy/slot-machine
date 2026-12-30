import type { BoardPlace, GameDefinition, Pots } from 'engine';
import { CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { money } from '../game/format';
import type { BoardShow } from '../game/useSlotMachine';
import type { Theme } from '../themes';
import { Bulbs } from '../themes/scenery';
import { jackpotColor, SymbolArt } from './SymbolArt';
import './Board.css';

interface Point { x: number; y: number }

/** Lays the trail out in rows that run back and forth, up to the finish at the top. Wide for desktops, tall for phones. */
function mapOf(count: number, tall: boolean) {
  const [columns, pitchX, pitchY, horizon] = tall ? [4, 152, 128, 226] : [7, 160, 158, 234];
  const rows = Math.ceil((count - 1) / columns);
  const margin = tall ? 92 : 120;
  const w = margin * 2 + (columns - 1) * pitchX;
  const h = horizon + rows * pitchY + (tall ? 84 : 42);
  const points: Point[] = Array.from({ length: count - 1 }, (_, i) => {
    const row = Math.floor(i / columns);
    const step = row % 2 ? columns - 1 - (i % columns) : i % columns;
    return { x: margin + step * pitchX, y: h - (tall ? 72 : 78) - row * pitchY + Math.sin(i * 1.9) * (tall ? 6 : 9) };
  });
  points.push(tall ? { x: w / 2, y: horizon + 6 } : { x: w - margin - 26, y: horizon + 14 });

  // A smooth curve through every place, in pieces so the travelled part can be coloured
  const at = (i: number) => points[Math.max(0, Math.min(count - 1, i))];
  const pieces = points.slice(1).map((to, i) => {
    const [before, from, after] = [at(i - 1), at(i), at(i + 2)];
    return `M${from.x} ${from.y}C${from.x + (to.x - before.x) / 6} ${from.y + (to.y - before.y) / 6} ${to.x - (after.x - from.x) / 6} ${to.y - (after.y - from.y) / 6} ${to.x} ${to.y}`;
  });

  // The middle of every four places, for small scenery
  const gaps: Point[] = [];
  for (let row = 0; row < rows - 1; row++) for (let c = 0; c < columns - 1; c++) gaps.push({ x: margin + (c + 0.5) * pitchX, y: h - (tall ? 72 : 78) - (row + 0.5) * pitchY });
  return { w, h, horizon, points, pieces, gaps };
}

const Arrow = ({ by }: { by: number }) => (
  <g transform={by < 0 ? 'scale(-1 1)' : undefined}>
    <path d="M-22 -20L0 0L-22 20M2 -20L24 0L2 20" fill="none" stroke="#fff6dc" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** One place on the trail: what you get for stopping there. */
const Place = ({ place, bet }: { place: BoardPlace; bet: number }) => {
  if (place.kind === 'cash') return <><circle cy="6" r="39" fill="#000" opacity=".28" /><SymbolArt id="coin" coin={{ times: place.times }} bet={bet} at={{ x: 2, y: 2, size: 84 }} /></>;
  if (place.kind === 'finish') {
    return (
      <>
        <circle cy="8" r="60" fill="#000" opacity=".3" />
        <circle r="60" fill="var(--action)" /><circle r="55" fill="none" stroke="#fff6dc" strokeWidth="5" strokeDasharray="8.640 8.640" />
        <SymbolArt id="coin" coin={{ times: place.times }} bet={bet} at={{ x: 2, y: 2, size: 100 }} />
      </>
    );
  }
  const face = place.kind === 'move' ? (place.by > 0 ? '#1f8f86' : '#c22f35') : place.kind === 'jackpots' ? '#4a2478' : place.kind === 'hold' ? '#9c3d16' : '#fff6dc';
  return (
    <>
      <circle cy="6" r="41" fill="#000" opacity=".28" /><circle r="41" fill="#fff6dc" /><circle r="35" fill={face} />
      {place.kind === 'start' && <><path d="M-13 24V-25" stroke="#5a2a3a" strokeWidth="6" strokeLinecap="round" /><path d="M-11 -25C2 -32 10 -16 25 -23V3C10 10 2 -6 -11 1Z" fill="#e0412f" /></>}
      {place.kind === 'move' && <Arrow by={place.by} />}
      {place.kind === 'rolls' && <SymbolArt id="dice" at={{ x: 0, y: 0, size: 60 }} />}
      {place.kind === 'freeSpins' && <SymbolArt id="ticket" at={{ x: 0, y: 0, size: 74 }} />}
      {place.kind === 'hold' && [[-13, 9], [13, 9], [0, -11]].map(([x, y]) => <SymbolArt key={x} id="coin" at={{ x, y, size: 36 }} />)}
      {place.kind === 'jackpots' && (
        <>
          <path d="M-24 17L-28 -14L-13 -2L0 -24L13 -2L28 -14L24 17Z" fill="#ffc62e" stroke="#ffc62e" strokeWidth="4" strokeLinejoin="round" /><path d="M-24 10H24V19H-24Z" fill="#e08a1a" />
          {Object.keys(place.weights).slice(0, 3).map((id, i) => <circle key={id} cx={(i - 1) * 15} cy="3" r="4.500" fill={jackpotColor[id]} stroke="#fff6dc" strokeWidth="1.500" />)}
        </>
      )}
    </>
  );
};

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

/** The die on the deck. While it rolls it flickers through its faces. */
const Die = ({ value, rolling }: { value: number; rolling: boolean }) => {
  const [flicker, setFlicker] = useState(value);
  useEffect(() => {
    if (!rolling) return;
    const timer = setInterval(() => setFlicker((f) => (f % 6) + 1), 70);
    return () => clearInterval(timer);
  }, [rolling]);
  const face = rolling ? flicker : value;
  return (
    <svg className={rolling ? 'die rolling' : 'die'} viewBox="0 0 100 104" role="img" aria-label={rolling ? 'The die is rolling' : `The die shows ${face}`}>
      <rect y="6" width="100" height="98" rx="20" fill="#8f1f2b" /><rect width="100" height="98" rx="20" fill="#df3a35" /><path d="M20 0H80A20 20 0 0 1 100 20A20 14 0 0 0 80 8H20A20 14 0 0 0 0 20A20 20 0 0 1 20 0Z" fill="#ff8a72" />
      {PIPS[face].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="10.500" fill="#fff6dc" />)}
    </svg>
  );
};

const tallQuery = '(max-aspect-ratio: 1/1)';

interface BoardProps {
  def: GameDefinition;
  theme: Theme;
  board: BoardShow;
  bet: number;
  pots: Pots;
  practice: boolean;
  soundOn: boolean;
  onRoll: () => void;
  onSkip: () => void;
  onSound: () => void;
}

/** The board game: a map of the theme's journey, the piece that travels it, and the story of every stop. */
export const Board = ({ def, theme, board, bet, pots, practice, soundOn, onRoll, onSkip, onSound }: BoardProps) => {
  const { places } = def.board!;
  const { title, goal, fuel, places: tales, arrived, stranded, trail, Ground, Destination, landmarks, decor, Piece } = theme.board;
  const room = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [tall, setTall] = useState(() => window.matchMedia(tallQuery).matches);
  const map = useMemo(() => mapOf(places.length, tall), [places, tall]);

  useEffect(() => {
    const query = window.matchMedia(tallQuery);
    const change = () => setTall(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  // While the board is up, nothing behind it can be reached. During a bonus game it is the other way round.
  useLayoutEffect(() => {
    const others = [...room.current!.parentElement!.children].filter((el): el is HTMLElement => el !== room.current && el instanceof HTMLElement);
    others.forEach((el) => el.toggleAttribute('inert', !board.away));
    room.current!.toggleAttribute('inert', board.away);
    return () => others.forEach((el) => el.removeAttribute('inert'));
  }, [board.away]);

  // Keep the button under the player's finger, or Enter key
  useEffect(() => {
    if (board.waiting) button.current?.focus({ preventScroll: true });
  }, [board.waiting]);

  const here = map.points[board.place];
  const next = map.points[Math.min(places.length - 1, board.place + 1)];
  const facing = next.x < here.x - 8 ? -1 : 1;
  const landed = places[board.stop ?? 0];
  const draw = board.stop !== null && landed.kind === 'jackpots' ? landed.weights : null;
  const taleOf = (i: number) => (i === places.length - 1 ? arrived : tales[i] ?? { name: 'Somewhere on the way', line: '' });
  const tale = board.ending === 'finished' ? arrived : board.ending === 'stopped' ? stranded : board.stop !== null ? taleOf(board.stop) : null;
  const setOut = board.rolls === def.board!.rolls && board.place === 0;
  const onTheWay = { name: 'And on we go', line: `The die says ${board.die}.` };
  const shown = tale ?? (board.rolling ? { name: 'Rolling…', line: goal } : setOut ? { ...tales[0], line: `${tales[0].line} ${goal}` } : onTheWay);
  const total = `${practice ? 'It would have paid' : 'You bring home'} ${money(board.won)}`;
  const label = board.ending ? (board.won > 0 && !practice ? 'Collect' : 'Go back') : 'Roll';

  const soundButton = (
    <button type="button" className="board-sound" aria-label={soundOn ? 'Mute' : 'Turn the sound on'} onClick={onSound}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500V14.500H7.500L12 18.500V5.500L7.500 9.500Z" fill="currentColor" /><path d={soundOn ? 'M15.500 9A4.500 4.500 0 0 1 15.500 15M17.800 6.500A8 8 0 0 1 17.800 17.500' : 'M16 9.500L21 14.500M21 9.500L16 14.500'} /></svg>
    </button>
  );

  return (
    <div className={board.away ? 'board-room away' : 'board-room'} ref={room} role="dialog" aria-label={title}>
      <div className={tall ? 'board tall' : 'board'} style={{ '--ratio': (map.w + 52) / (map.h + 52) } as CSSProperties}>
        <div className="board-frame">
          <svg className="board-map" viewBox={`-26 -26 ${map.w + 52} ${map.h + 52}`} aria-hidden="true">
            <defs><clipPath id="c-map"><rect width={map.w} height={map.h} rx="20" /></clipPath></defs>
            <rect x="-26" y="-26" width={map.w + 52} height={map.h + 52} rx="42" fill="var(--ring-dark)" /><rect x="-26" y="-26" width={map.w + 52} height={map.h + 46} rx="42" fill="var(--ring)" />
            <Bulbs d={`M20 -13H${map.w - 20}A33 33 0 0 1 ${map.w + 13} 20V${map.h - 20}A33 33 0 0 1 ${map.w - 20} ${map.h + 13}H20A33 33 0 0 1 -13 ${map.h - 20}V20A33 33 0 0 1 20 -13Z`} count={2 * Math.round((map.w + map.h) / 34)} size={11} on="var(--bulb)" off="var(--bulb-off)" />
            <g clipPath="url(#c-map)">
              <Ground w={map.w} h={map.h} horizon={map.horizon} goal={map.points[places.length - 1]} />
              <g transform={`translate(${map.points[places.length - 1].x} ${map.points[places.length - 1].y - 26}) scale(${tall ? 0.8 : 1})`}><Destination /></g>
              {map.gaps.map(({ x, y }, i) => <g key={i} transform={`translate(${x + ((i * 37) % 17) - 8} ${y + 22}) scale(${tall ? 0.62 : 0.8})`}>{decor[(i * 3 + Math.floor(i / 5)) % decor.length]}</g>)}
              <g fill="none" strokeLinecap="round">
                {[[trail.edge, 46], [trail.road, 36]].map(([color, width]) => <path key={width} d={map.pieces.join('')} stroke={color as string} strokeWidth={width} />)}
                <path d={map.pieces.join('')} stroke={trail.line} strokeWidth="4" strokeDasharray={trail.dash} />
                {map.pieces.map((d, i) => <path key={i} className="travelled" d={d} pathLength="1" stroke={trail.done} strokeWidth="9" strokeDasharray="1 1.100" strokeDashoffset={i < board.place ? 0 : 1.05} />)}
              </g>
              {Object.entries(landmarks).map(([i, art]) => map.points[+i] && <g key={i} transform={`translate(${map.points[+i].x} ${map.points[+i].y}) scale(${tall ? 0.86 : 1})`}>{art}</g>)}
              {places.map((place, i) => (
                <g key={i} transform={`translate(${map.points[i].x} ${map.points[i].y})`}>
                  {i === board.place && <circle className="here" r={place.kind === 'finish' ? 70 : 52} fill="none" stroke="var(--bulb)" strokeWidth="8" />}
                  <Place place={place} bet={bet} />
                </g>
              ))}
              <g className="piece" style={{ transform: `translate(${here.x}px, ${here.y - 16}px)` }}>
                <g key={board.place} className="hop"><g transform={`scale(${tall ? 0.86 * facing : facing} ${tall ? 0.86 : 1})`}><Piece /></g></g>
              </g>
            </g>
          </svg>
          <h2 className="board-title">{title}</h2>
          {!tall && soundButton}
        </div>

        <div className="board-deck">
          {tall && soundButton}
          <div className="board-story" role="status">
            <h3>{shown.name}</h3>
            <p>{shown.line}</p>
            {board.ending ? <b className="prize">{total}</b> : board.prize && !draw && <b className="prize" key={board.prize}>{board.prize}</b>}
            {draw && !board.ending && (
              <ul className="draw" aria-label="Jackpot draw, with the chance of each">
                {Object.entries(draw).map(([id, weight]) => {
                  const jackpot = def.jackpots!.find((j) => j.id === id)!;
                  const sum = Object.values(draw).reduce((a, b) => a + b, 0);
                  const won = board.prize !== null && board.lit === id;
                  return (
                    <li key={id} className={won ? 'lit won' : board.lit === id ? 'lit' : undefined} style={{ '--color': jackpotColor[id] } as CSSProperties}>
                      <b>{jackpot.label}</b> {won ? board.prize!.split('+')[1] : money(Math.floor(pots[id] ?? jackpot.seed * bet))} <small>{Math.round((100 * weight) / sum)}%</small>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <Die value={board.die} rolling={board.rolling} />
          <dl className="board-meters">
            <div>
              <dt>{board.rolls === 1 ? fuel.one : fuel.many} left</dt>
              <dd aria-label={String(board.rolls)}>{Array.from({ length: Math.max(board.rolls, def.board!.rolls) }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < board.rolls ? undefined : 'used'} aria-hidden="true"><fuel.Icon /></svg>)}</dd>
            </div>
            <div><dt>{practice ? 'Practice win' : 'Won on this trip'}</dt><dd className="sum">{money(board.won)}</dd></div>
          </dl>
          <div className="board-buttons">
            <button type="button" ref={button} className="roll" aria-disabled={!board.waiting} onClick={() => board.waiting && onRoll()}>{label}</button>
            {!board.ending && <button type="button" className="skip" onClick={onSkip}>Skip to the end</button>}
          </div>
        </div>
      </div>
    </div>
  );
};
