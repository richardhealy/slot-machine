import type { Coin } from 'engine';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { SymbolArt } from './SymbolArt';

// The reel is a real cylinder: FACES flat panels arranged around an axis in CSS 3D.
// `position` counts faces that have rolled past; whole numbers sit in the middle row.
// The drum rolls downwards, so the next face up is `position + 1`.
const FACES = 16; // --radius in SlotMachine.css is worked out for this many
const STEP_DEG = 360 / FACES;

const CRUISE = 27; // Faces per second at full speed
const LANDING = 9; // Faces per second as the reel hits its stop
const SLOW_LANDING = 5; // The same when something is still at stake
const RAMP_S = 0.22; // Time to reach full speed

export interface Landing {
  strip: string[];
  /** Strip position that ends up in the top row. */
  stop: number;
  /** Values for the coins in view, one per row. */
  coins?: (Coin | null)[];
  /** The bet, for writing amounts on the coins. */
  bet: number;
}

export interface ReelHandle {
  start: (delayMs?: number) => void;
  /**
   * Land on a strip position. Without one, the reel lands wherever it is.
   * `onHit` runs the moment it hits the stop; the promise waits until it has settled.
   */
  stop: (landing?: Landing, options?: { pace?: 'normal' | 'slow' | 'instant'; onHit?: () => void }) => Promise<void>;
}

interface ReelProps {
  strip: string[];
  /** Strip position in the top row before the first spin. */
  firstStop: number;
  /** Rows to celebrate, 0 at the top. */
  wonRows: number[];
}

interface Face {
  symbol: string;
  coin?: Coin | null;
  bet: number;
}

const mod = (n: number, size: number) => ((n % size) + size) % size;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What the face `offset` steps above the middle row shows. */
const faceAt = ({ strip, stop, coins, bet }: Landing, offset: number): Face => ({
  symbol: strip[mod(stop + 1 - offset, strip.length)],
  coin: coins?.[1 - offset],
  bet,
});

export const Reel = forwardRef<ReelHandle, ReelProps>(({ strip, firstStop, wonRows }, ref) => {
  const [faces, setFaces] = useState(() =>
    Array.from({ length: FACES }, (_, i) => faceAt({ strip, stop: firstStop, bet: 0 }, i < FACES / 2 ? i : i - FACES)),
  );
  const [middle, setMiddle] = useState(0);
  const drum = useRef<HTMLDivElement>(null);
  const blur = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const frame = useRef(0);

  const paint = (pos: number, speed: number) => {
    position.current = pos;
    if (drum.current) drum.current.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(${-pos * STEP_DEG}deg)`;
    if (blur.current) blur.current.style.opacity = String(Math.min(1, speed / CRUISE));
  };

  // Puts the result, and the real strip around it, on the faces around `target`.
  const dress = (target: number, landing: Landing) =>
    setFaces((old) => {
      const next = [...old];
      for (let offset = -3; offset <= 3; offset++) next[mod(target + offset, FACES)] = faceAt(landing, offset);
      return next;
    });

  useEffect(() => {
    paint(position.current, 0);
    return () => cancelAnimationFrame(frame.current);
  }, []);

  useImperativeHandle(ref, () => ({
    start(delayMs = 0) {
      cancelAnimationFrame(frame.current);
      if (reducedMotion()) return;
      const begin = performance.now() + delayMs;
      let previous = begin;
      const tick = (now: number) => {
        const age = Math.max(0, (now - begin) / 1000);
        const speed = CRUISE * Math.min(1, age / RAMP_S);
        const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
        previous = Math.max(begin, now);
        paint(position.current + speed * dt, speed);
        frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    },

    stop(landing, { pace = 'normal', onHit } = {}) {
      cancelAnimationFrame(frame.current);
      const slow = pace === 'slow';
      const from = position.current;
      // Half a turn ahead is the back of the drum, so the result is put in place out of sight.
      const target = Math.ceil(from) + FACES / 2 + (slow ? FACES : 0);
      if (landing) dress(target, landing);
      setMiddle(mod(target, FACES));

      if (pace === 'instant' || reducedMotion()) {
        paint(target, 0);
        onHit?.();
        return Promise.resolve();
      }

      const arrival = slow ? SLOW_LANDING : LANDING;
      const brakeS = (2 * (target - from)) / (CRUISE + arrival);
      return new Promise((resolve) => {
        const begin = performance.now();
        let hit = false;
        const tick = (now: number) => {
          const t = Math.max(0, (now - begin) / 1000);
          if (t < brakeS) {
            const speed = CRUISE + (arrival - CRUISE) * (t / brakeS);
            paint(from + ((CRUISE + speed) / 2) * t, speed);
          } else {
            if (!hit) onHit?.();
            hit = true;
            // The drum hits its stop and rocks back: a damped spring that keeps the landing speed.
            const s = t - brakeS;
            const rock = (arrival / 26) * Math.exp(-11 * s) * Math.sin(26 * s);
            if (s > 0.42) {
              paint(target, 0);
              resolve();
              return;
            }
            paint(target + rock, 0);
          }
          frame.current = requestAnimationFrame(tick);
        };
        frame.current = requestAnimationFrame(tick);
      });
    },
  }), []);

  return (
    <div className="reel">
      <div className="drum" ref={drum}>
        {faces.map(({ symbol, coin, bet }, i) => (
          <div
            key={i}
            className={wonRows.some((row) => mod(middle + 1 - row, FACES) === i) ? 'face won' : 'face'}
            style={{ transform: `rotateX(${i * STEP_DEG}deg) translateZ(var(--radius)) scale(calc(1 / var(--sharpness)))` }}
          >
            <SymbolArt id={symbol} coin={coin} bet={bet} />
          </div>
        ))}
      </div>
      <div className="blur" ref={blur} />
      <div className="curve" />
    </div>
  );
});
Reel.displayName = 'Reel';
