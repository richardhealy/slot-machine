import { CSSProperties, PointerEvent, useEffect, useRef, useState } from 'react';

const TRAVEL = 340; // Grid units the ball moves; matches .lever in SlotMachine.css
const TRIGGER = 0.55; // How far down counts as a pull

/** The arm. Drag it down and let go, or click it. It also swings when the spin button is used. */
export const Lever = ({ spinning, disabled, onPull }: { spinning: boolean; disabled: boolean; onPull: () => void }) => {
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const travelPx = useRef(1);
  const dragged = useRef(false);

  useEffect(() => {
    if (!spinning || dragged.current) return;
    setPull(1);
    const timer = setTimeout(() => setPull(0), 230);
    return () => {
      clearTimeout(timer);
      setPull(0);
    };
  }, [spinning]);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    dragged.current = false;
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    travelPx.current = (e.currentTarget.offsetHeight / 390) * TRAVEL;
    setDragging(true);
  };

  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const next = Math.min(1, Math.max(0, (e.clientY - startY.current) / travelPx.current));
    if (next > 0.04) dragged.current = true;
    setPull(next);
  };

  const release = () => {
    if (!dragging) return;
    setDragging(false);
    if (dragged.current && pull > TRIGGER) onPull();
    setPull(0);
  };

  return (
    <button
      type="button"
      className={dragging ? 'lever dragging' : 'lever'}
      style={{ '--pull': pull } as CSSProperties}
      aria-label="Pull the lever to spin"
      disabled={disabled}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onClick={() => {
        // A drag ends in a click too; that one has already been handled.
        if (!dragged.current) onPull();
        else setTimeout(() => (dragged.current = false));
      }}
    >
      <span className="rod" />
      <span className="ball" />
    </button>
  );
};
