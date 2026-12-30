import { useEffect, useRef, useState } from 'react';

/** A row of number wheels that rolls to each new value. */
export const Counter = ({ label, value, digits = 6 }: { label: string; value: number; digits?: number }) => {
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

  const text = String(shown);
  const wheels = text.padStart(digits, '0').split('');
  const firstLit = wheels.length - text.length;

  return (
    <div className="counter">
      <span className="counter-label">{label}</span>
      <span className="wheels" role="img" aria-label={`${label}: $${value}`}>
        <i className="lit">$</i>
        {wheels.map((digit, i) => <i key={wheels.length - i} className={i >= firstLit ? 'lit' : undefined}>{digit}</i>)}
      </span>
    </div>
  );
};
