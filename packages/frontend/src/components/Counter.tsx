import { useEffect, useRef, useState } from 'react';
import { money } from '../game/format';

/** A row of number wheels that rolls to each new value. The value is in cents; `digits` counts whole dollars. */
export const Counter = ({ label, value, digits }: { label: string; value: number; digits: number }) => {
  const [shown, setShown] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (from === value) return;
    const duration = value > from ? 900 : 250;
    const begin = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, Math.max(0, (now - begin) / duration));
      current.current = Math.round(from + (value - from) * (1 - (1 - t) ** 3));
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const dollars = String(Math.floor(shown / 100));
  const wheels = dollars.padStart(digits, '0').split('');
  const firstLit = wheels.length - dollars.length;

  return (
    <div className="counter">
      <span className="counter-label">{label}</span>
      <span className="wheels" role="img" aria-label={`${label}: ${money(value)}`}>
        <i className="lit">$</i>
        {wheels.map((digit, i) => <i key={wheels.length - i} className={i >= firstLit ? 'lit' : undefined}>{digit}</i>)}
        {String(shown % 100).padStart(2, '0').split('').map((digit, i) => <i key={`c${i}`} className="cents">{digit}</i>)}
      </span>
    </div>
  );
};
