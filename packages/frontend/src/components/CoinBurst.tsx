import { RefObject, useEffect, useRef } from 'react';

interface Coin { x: number; y: number; vx: number; vy: number; r: number; turn: number; spin: number; delay: number }

const GRAVITY = 1500;

/** Throws coins out of the tray after a win. Bigger multiples throw more coins. `width` is the machine's, in grid units. */
export const CoinBurst = ({ multiple, width, origin }: { multiple: number; width: number; origin: RefObject<HTMLElement> }) => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    const box = origin.current?.getBoundingClientRect();
    if (!multiple || !el || !ctx || !box) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const { innerWidth: w, innerHeight: h } = window;
    const dpr = Math.min(2, window.devicePixelRatio);
    el.width = w * dpr;
    el.height = h * dpr;
    ctx.scale(dpr, dpr);

    const unit = box.width / width;
    const size = Math.min(multiple, 100); // A jackpot can be thousands of bets; this many coins already fill the screen
    const lift = Math.sqrt(2 * GRAVITY * h);
    const coins: Coin[] = Array.from({ length: 30 + size * 1.3 }, () => ({
      x: box.left + unit * ((width - 58) / 2 - 90 + Math.random() * 180),
      y: Math.min(h, box.top + unit * 752),
      vx: (Math.random() - 0.5) * Math.min(1100, w * 1.1),
      vy: -lift * (0.5 + Math.random() * 0.48),
      r: unit * (11 + Math.random() * 9),
      turn: Math.random() * 6,
      spin: 5 + Math.random() * 9,
      delay: Math.random() * (0.35 + size / 90),
    }));

    const begin = performance.now();
    let frame = requestAnimationFrame(function draw(now) {
      const clock = (now - begin) / 1000;
      let alive = false;
      ctx.clearRect(0, 0, w, h);
      for (const c of coins) {
        const t = clock - c.delay;
        const y = c.y + c.vy * t + (GRAVITY * t * t) / 2;
        if (t < 0 || y < h + 40) alive = true;
        if (t < 0 || y > h + 40) continue;
        const face = Math.cos(c.turn + c.spin * t);
        const squash = Math.max(0.12, Math.abs(face));
        ctx.save();
        ctx.translate(c.x + c.vx * t, y);
        ctx.rotate(c.vx / 1500);
        ctx.fillStyle = '#a8620f';
        ctx.beginPath(); ctx.ellipse(c.r * 0.16, c.r * 0.1, c.r * squash, c.r, 0, 0, 7); ctx.fill();
        ctx.fillStyle = face > 0 ? '#ffc931' : '#f0a51d';
        ctx.beginPath(); ctx.ellipse(0, 0, c.r * squash, c.r, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff0a8';
        ctx.beginPath(); ctx.ellipse(-c.r * 0.06 * squash, -c.r * 0.06, c.r * 0.66 * squash, c.r * 0.66, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#eda01a';
        ctx.beginPath(); ctx.ellipse(0, 0, c.r * 0.56 * squash, c.r * 0.6, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
      if (alive) frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, w, h);
    });
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, w, h);
    };
  }, [multiple, width, origin]);

  return <canvas ref={canvas} className="coins" aria-hidden="true" />;
};
