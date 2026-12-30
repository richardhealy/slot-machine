import { ReactNode } from 'react';

// Small drawing helpers shared by the scenes. All scenes use a 1600 x 1000 grid.

/** The part every phone and widescreen shows is the middle, so the machine always stands there. */
export const Backdrop = ({ children }: { children: ReactNode }) => (
  <svg className="backdrop" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    {children}
  </svg>
);

/** Scenery that fades in for bonus rounds. Postcards leave `on` out, and skip it. */
export const BonusLight = ({ on, children }: { on?: boolean; children: ReactNode }) =>
  on === undefined ? null : <g className={on ? 'bonus-light on' : 'bonus-light'}>{children}</g>;

/** Flat rings of sky around a sun or moon, largest first. */
export const Halo = ({ x, y, rings }: { x: number; y: number; rings: [radius: number, color: string][] }) => (
  <g>{rings.map(([r, fill]) => <circle key={r} cx={x} cy={y} r={r} fill={fill} />)}</g>
);

/** Four-pointed stars that twinkle out of step. */
export const Stars = ({ at, fill }: { at: [x: number, y: number, size: number][]; fill: string }) => (
  <g fill={fill}>
    {at.map(([x, y, s], i) => (
      <path
        key={i}
        className="twinkle"
        style={{ animationDelay: `${(i * 0.73) % 4}s` }}
        d={`M${x} ${y - s}Q${x + s * 0.12} ${y - s * 0.12} ${x + s} ${y}Q${x + s * 0.12} ${y + s * 0.12} ${x} ${y + s}Q${x - s * 0.12} ${y + s * 0.12} ${x - s} ${y}Q${x - s * 0.12} ${y - s * 0.12} ${x} ${y - s}Z`}
      />
    ))}
  </g>
);

/** A row of light bulbs along a path. `count` bulbs are lit in turn. */
export const Bulbs = ({ d, count, size, on, off }: { d: string; count: number; size: number; on: string; off: string }) => (
  <g fill="none" strokeLinecap="round" strokeWidth={size}>
    <path d={d} pathLength={count} strokeDasharray="0 1" stroke={off} />
    <path className="chase" d={d} pathLength={count} strokeDasharray="0 2" stroke={on} />
  </g>
);

const frondAngles = [-168, -142, -115, -88, -62, -34, -8, 20, 160];

export const Palm = ({ x, y, height, lean, scale = 1, trunk, leaf, leafLight }: {
  x: number; y: number; height: number; lean: number; scale?: number; trunk: string; leaf: string; leafLight: string;
}) => {
  const top = `${x + lean} ${y - height}`;
  return (
    <g>
      <path d={`M${x - 11 * scale} ${y}Q${x + lean * 0.1} ${y - height * 0.6} ${top}Q${x + lean * 0.3} ${y - height * 0.55} ${x + 12 * scale} ${y}Z`} fill={trunk} stroke={trunk} strokeWidth={7 * scale} strokeLinejoin="round" />
      <g transform={`translate(${top}) scale(${scale})`}>
        {frondAngles.map((a, i) => (
          <g key={a} transform={`rotate(${a})${Math.abs(a) > 90 ? ' scale(1 -1)' : ''}`}>
            <path d="M0 0C34 -34 92 -36 138 22C126 14 120 14 114 18C110 6 102 4 95 8C90 -3 80 -5 72 0C66 -8 56 -8 49 -2C38 -8 18 -4 0 0Z" fill={i % 2 ? leafLight : leaf} />
          </g>
        ))}
        <circle cx="-7" cy="6" r="9" fill={trunk} /><circle cx="9" cy="8" r="9" fill={trunk} />
      </g>
    </g>
  );
};
