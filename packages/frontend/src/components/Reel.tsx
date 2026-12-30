import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { SYMBOLS, randomSymbol } from '../game/config';
import { SymbolArt } from './SymbolArt';

// The reel is a real cylinder: FACES flat panels arranged around an axis in CSS 3D.
// `position` counts faces that have rolled past; whole numbers sit on the centre line.
const FACES = 16; // Must match --faces in SlotMachine.css
const STEP_DEG = 360 / FACES;

const CRUISE = 27; // Faces per second at full speed
const LANDING = 9; // Faces per second as the reel hits its stop
const RAMP_S = 0.22; // Time to reach full speed

export interface ReelHandle {
  start: (delayMs?: number) => void;
  /** Land on a symbol index. Without one, the reel lands wherever it is. */
  stop: (symbol?: number) => Promise<void>;
}

interface ReelProps {
  won: boolean;
  /** Symbol index on the centre line before the first spin. */
  firstSymbol: number;
}

const mod = (n: number) => ((n % FACES) + FACES) % FACES;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Reel = forwardRef<ReelHandle, ReelProps>(({ won, firstSymbol }, ref) => {
  const [faces, setFaces] = useState(() => Array.from({ length: FACES }, (_, i) => (i + firstSymbol) % SYMBOLS.length));
  const [landedFace, setLandedFace] = useState(0);
  const drum = useRef<HTMLDivElement>(null);
  const blur = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const frame = useRef(0);

  const paint = (pos: number, speed: number) => {
    position.current = pos;
    if (drum.current) drum.current.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(${-pos * STEP_DEG}deg)`;
    if (blur.current) blur.current.style.opacity = String(Math.min(1, speed / CRUISE));
  };

  // Put a symbol and two random neighbours on the faces around `target`.
  const dress = (target: number, symbol: number) =>
    setFaces((old) => {
      const next = [...old];
      next[mod(target - 1)] = randomSymbol();
      next[mod(target)] = symbol;
      next[mod(target + 1)] = randomSymbol();
      return next;
    });

  useEffect(() => {
    paint(position.current, 0);
    return () => cancelAnimationFrame(frame.current);
  }, []);

  useImperativeHandle(ref, () => ({
    start(delayMs = 0) {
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

    stop(symbol) {
      cancelAnimationFrame(frame.current);
      const from = position.current;
      // Half a turn ahead is the back of the drum, so the result is put in place out of sight.
      const target = Math.ceil(from) + FACES / 2;
      if (symbol !== undefined) dress(target, symbol);
      setLandedFace(mod(target));

      if (reducedMotion()) {
        paint(target, 0);
        return Promise.resolve();
      }

      const distance = target - from;
      const brakeS = (2 * distance) / (CRUISE + LANDING);
      return new Promise((resolve) => {
        const begin = performance.now();
        const tick = (now: number) => {
          const t = Math.max(0, (now - begin) / 1000);
          if (t < brakeS) {
            const speed = CRUISE + (LANDING - CRUISE) * (t / brakeS);
            paint(from + ((CRUISE + speed) / 2) * t, speed);
          } else {
            // The drum hits its stop and rocks back: a damped spring that keeps the landing speed.
            const s = t - brakeS;
            const rock = (LANDING / 26) * Math.exp(-11 * s) * Math.sin(26 * s);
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
        {faces.map((symbol, i) => (
          <div
            key={i}
            className={won && i === landedFace ? 'face won' : 'face'}
            style={{ transform: `rotateX(${i * STEP_DEG}deg) translateZ(var(--radius)) scale(calc(1 / var(--sharpness)))` }}
          >
            <SymbolArt id={SYMBOLS[symbol].id} />
          </div>
        ))}
      </div>
      <div className="blur" ref={blur} />
      <div className="curve" />
    </div>
  );
});
Reel.displayName = 'Reel';
