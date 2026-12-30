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

/** Land with a wavy top edge that fills everything below it. */
export const Ridge = ({ w, h, y, wave, shift = 0, fill }: { w: number; h: number; y: number; wave: number; shift?: number; fill: string }) => {
  const step = 160;
  let d = `M${-step - shift} ${y}`;
  for (let x = -step - shift, i = 0; x < w + step; x += step, i++) d += `Q${x + step / 2} ${y + (i % 2 ? wave : -wave)} ${x + step} ${y}`;
  return <path d={`${d}V${h + 9}H${-step - shift}Z`} fill={fill} />;
};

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

/** A tall cactus with two arms, about 210 high. */
export const Saguaro = ({ x, y, s, fill, light }: { x: number; y: number; s: number; fill: string; light: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    <g stroke={fill} strokeWidth="30">
      <path d="M0 20V-190" /><path d="M0 -60H-34Q-52 -60 -52 -78V-118" strokeWidth="23" /><path d="M0 -92H36Q54 -92 54 -110V-160" strokeWidth="23" />
    </g>
    <path d="M10 -20V-188M61 -108V-158M-45 -78V-116" stroke={light} strokeWidth="4" />
  </g>
);

/** An open-topped car facing right, 372 wide, on its wheels at y = 112. */
export const Convertible = () => (
  <g>
    <ellipse cx="184" cy="106" rx="198" ry="11" fill="#1c0a1c" />
    <path d="M134 40L158 4L164 4L146 42Z" fill="#fff1d0" /><path d="M146 42L164 8L186 41Z" fill="#ffc98a" opacity=".55" />
    <path d="M166 44C164 26 174 20 186 22L194 44ZM216 44C214 24 226 18 240 21L248 44Z" fill="#fff1d0" />
    <path d="M4 82C-2 62 6 50 26 46L132 38C142 42 150 43 160 43H262C296 42 326 24 366 2C362 18 360 30 360 42C366 58 364 74 358 84Z" fill="#e6533c" />
    <path d="M4 82C2 72 2 66 5 60C110 70 236 72 361 48C366 60 363 74 358 84Z" fill="#a82a38" />
    <path d="M26 46L132 38C142 42 150 43 160 43H262C296 42 326 24 366 2C330 32 300 49 262 50H150C110 48 60 50 26 46Z" fill="#ff8a62" />
    <path d="M3 64C110 73 236 74 361 50" fill="none" stroke="#fff1d0" strokeWidth="4" />
    <path d="M0 78H20V88H4ZM340 78H366L360 90H340Z" fill="#f3e6cf" />
    <ellipse cx="15" cy="58" rx="8" ry="8.500" fill="#fff6d0" /><path d="M347 23L372 18L370 27L347 31Z" fill="#ffc34d" />
    {[84, 284].map((x) => (
      <g key={x}>
        <circle cx={x} cy="84" r="28" fill="#3a1029" /><circle cx={x} cy="86" r="23" fill="#1c0a1c" /><circle cx={x} cy="86" r="16.500" fill="#fff1d0" />
        <circle cx={x} cy="86" r="10" fill="#8f7f86" /><circle cx={x - 2} cy="84" r="5" fill="#f3e6cf" />
      </g>
    ))}
  </g>
);

const wall = ['#f28a66', '#ffd98a', '#fff4df', '#f4b45c', '#e9685a', '#ffe9c4', '#f7a98c'];

/** A painted house with shutters. `i` picks its colours. */
export const House = ({ box: [x, y, w, h], i }: { box: [number, number, number, number]; i: number }) => {
  const cols = w > 72 ? 3 : 2;
  const gap = w / (cols + 0.35);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} fill={wall[i % wall.length]} />
      <path d={`M${w * 0.78} 0H${w}V${h}H${w * 0.78}Z`} fill="#7c3b4d" opacity=".22" />
      <path d={`M-5 2L${w * 0.24} -17H${w * 0.8}L${w + 5} 2Z`} fill="#cf5638" /><path d={`M${w * 0.62} -17H${w * 0.8}L${w + 5} 2H${w * 0.72}Z`} fill="#a63f32" />
      {Array.from({ length: cols * Math.floor(h / 40) }, (_, n) => (
        <g key={n} transform={`translate(${gap * 0.32 + (n % cols) * gap} ${14 + Math.floor(n / cols) * 36})`}>
          <rect width="11" height="18" fill="#2d5d78" /><path d="M-5 0H0V18H-5ZM11 0H16V18H11Z" fill={i % 2 ? '#2f8f83' : '#2f6fb0'} />
        </g>
      ))}
    </g>
  );
};

/** A sailing boat, bobbing on the water. */
export const Sail = ({ x, y, s, a, b }: { x: number; y: number; s: number; a: string; b: string }) => (
  <g className="bob" style={{ animationDelay: `${-x / 300}s` }}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-62 14H70C66 32 56 40 40 40H-38C-52 40 -60 30 -62 14Z" fill="#fff8ea" /><path d="M-60 24H67C62 35 54 40 40 40H-38C-50 40 -57 34 -60 24Z" fill={b} />
      <path d="M0 12V-150" stroke="#6b4334" strokeWidth="5" />
      <path d="M6 -150C52 -100 72 -50 76 4H6Z" fill={a} /><path d="M6 -78C40 -70 58 -62 66 -42C72 -26 75 -10 76 4H6Z" fill={b} />
      <path d="M-6 -138C-30 -90 -44 -40 -52 4H-6Z" fill="#fff8ea" /><path d="M-6 -138C-14 -90 -16 -40 -18 4H-6Z" fill="#cfdde6" />
      <path d="M-70 50C-40 44 -10 56 20 50S70 46 92 52" fill="none" stroke="#fff8ea" strokeWidth="4" strokeLinecap="round" />
    </g>
  </g>
);

/** A pine tree under snow, about 270 high. */
export const Pine = ({ x, y, s, dark, mid }: { x: number; y: number; s: number; dark: string; mid: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-9 -30H9V6H-9Z" fill="#4a2a22" />
    {[0, 1, 2, 3].map((i) => {
      const w = 78 - i * 16;
      const base = -20 - i * 52;
      return (
        <g key={i}>
          <path d={`M0 ${base - 92}L${w} ${base}Q${w * 0.5} ${base + 14} 0 ${base + 10}Q${-w * 0.5} ${base + 14} ${-w} ${base}Z`} fill={dark} />
          <path d={`M0 ${base - 92}L${-w} ${base}Q${-w * 0.5} ${base + 14} ${-w * 0.1} ${base + 8}Z`} fill={mid} />
          <path d={`M0 ${base - 92}L${-w * 0.62} ${base - 35}Q${-w * 0.36} ${base - 40} ${-w * 0.22} ${base - 26}Q${w * 0.04} ${base - 42} ${w * 0.4} ${base - 55}Z`} fill="#eef7f5" />
        </g>
      );
    })}
  </g>
);
