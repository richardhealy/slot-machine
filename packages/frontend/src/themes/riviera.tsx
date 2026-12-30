import { Backdrop, BonusLight, Halo } from './scenery';
import type { SceneProps, Theme } from './types';

const wall = ['#f28a66', '#ffd98a', '#fff4df', '#f4b45c', '#e9685a', '#ffe9c4', '#f7a98c'];

// x, y, width, height of each house on the headland
const houses: [number, number, number, number][] = [
  [28, 440, 74, 120], [96, 470, 66, 130], [156, 432, 80, 170], [262, 486, 70, 130], [226, 530, 62, 110],
  [0, 540, 76, 150], [70, 566, 84, 150], [148, 588, 72, 130], [214, 610, 86, 120], [294, 578, 70, 140], [356, 626, 74, 100],
];

const House = ({ box: [x, y, w, h], i }: { box: [number, number, number, number]; i: number }) => {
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

const Sail = ({ x, y, s, a, b }: { x: number; y: number; s: number; a: string; b: string }) => (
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

const Parasol = ({ x, y, s, tilt, color, dark }: { x: number; y: number; s: number; tilt: number; color: string; dark: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="60" cy="8" rx="170" ry="16" fill="#d9a25c" />
    <g transform={`rotate(${tilt})`}>
      <path d="M-5 -10H5V-300H-5Z" fill="#fff8ea" /><path d="M1 -10H5V-300H1Z" fill="#b98a6a" />
      <path d="M-160 -196C-150 -286 -70 -322 0 -322C70 -322 150 -286 160 -196C130 -210 108 -210 96 -196C76 -212 48 -212 32 -196C14 -212 -14 -212 -32 -196C-48 -212 -76 -212 -96 -196C-108 -210 -130 -210 -160 -196Z" fill="#fff8ea" />
      <path d="M0 -322C-70 -322 -150 -286 -160 -196C-130 -210 -108 -210 -96 -196C-92 -250 -52 -304 0 -322ZM0 -322C-22 -290 -34 -240 -32 -196C-14 -212 14 -212 32 -196C34 -240 22 -290 0 -322ZM0 -322C52 -304 92 -250 96 -196C108 -210 130 -210 160 -196C150 -286 70 -322 0 -322Z" fill={color} />
      <path d="M0 -322C70 -322 150 -286 160 -196C130 -210 108 -210 96 -196C92 -250 52 -304 0 -322Z" fill={dark} />
      <circle cy="-326" r="7" fill="#fff8ea" />
    </g>
  </g>
);

const Lounger = ({ x, y, flip, color }: { x: number; y: number; flip?: boolean; color: string }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M10 0L30 40M150 0L132 40" stroke="#8c5a3c" strokeWidth="7" strokeLinecap="round" />
    <path d="M-34 -62C-28 -70 -18 -70 -12 -60L16 -8H166C174 -8 174 6 166 6H8C2 6 0 4 -4 -2Z" fill={color} />
    <path d="M-34 -62C-28 -70 -18 -70 -12 -60L-6 -48L-26 -42ZM40 -8H64V6H40ZM92 -8H116V6H92Z" fill="#fff8ea" />
  </g>
);

// x, y, rotation of the lemons and leaves hanging into the top corner
const lemons: [number, number, number][] = [[1392, 134, 24], [1522, 206, -12], [1290, 66, 52]];
const leaves: [number, number, number, number][] = [
  [1600, 40, 168, 1.5], [1560, 20, 140, 1.5], [1500, 40, 196, 1.4], [1440, 40, 120, 1.4], [1400, 30, 172, 1.35], [1350, 24, 150, 1.2],
  [1330, 10, 200, 1.2], [1600, 130, 150, 1.4], [1600, 180, 190, 1.2], [1470, 60, 84, 1.25], [1250, 4, 160, 1],
];

// x, y, radius, colour, delay in seconds
const fireworks: [number, number, number, string, number][] = [
  [250, 190, 150, '#ff7a5c', 0], [560, 110, 110, '#ffd84a', 0.8], [1090, 150, 130, '#7fe3ff', 0.4], [1380, 240, 160, '#ff9ad0', 1.3], [90, 330, 90, '#ffd84a', 1.7], [1270, 90, 90, '#b8f27a', 2],
];

const Firework = ({ burst: [x, y, r, color, delay] }: { burst: [number, number, number, string, number] }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="firework" style={{ animationDelay: `${delay}s` }} stroke={color} strokeLinecap="round">
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 22.5})`}><path d={`M0 ${-r * 0.45}V${-r * (i % 2 ? 0.72 : 0.9)}`} strokeWidth="5" /><path d={`M0 ${-r * (i % 2 ? 0.82 : 1)}V${-r * (i % 2 ? 0.82 : 1)}`} strokeWidth="10" /></g>
      ))}
    </g>
  </g>
);

// Paper lanterns strung over the beach: x, y, colour
const lanterns: [number, number, string][] = [
  [80, 562, '#ffb347'], [190, 604, '#ff7a5c'], [310, 628, '#ffe27a'], [430, 632, '#ff9ad0'], [1170, 632, '#ffe27a'], [1290, 628, '#ff7a5c'], [1410, 604, '#ffb347'], [1520, 562, '#ff9ad0'],
];

const Scene = ({ bonus }: SceneProps) => (
  <Backdrop>
    <rect width="1600" height="1000" fill="#1a6fcb" />
    <Halo x={800} y={520} rings={[[900, '#2a82d8'], [740, '#4297e2'], [600, '#63adea'], [465, '#92c8f1'], [345, '#fff3c9']]} />
    <g fill="#fff8ea">
      <path d="M470 214C470 186 506 176 524 196C536 164 592 164 602 200C630 190 656 206 652 232H452C446 222 456 212 470 214Z" />
      <path d="M1064 300C1064 280 1090 272 1104 286C1114 262 1154 262 1162 290C1184 284 1202 296 1198 314H1050C1046 306 1054 298 1064 300Z" />
      <path d="M60 176C60 154 88 146 102 162C112 136 158 136 166 166C190 158 208 170 204 190H46C42 182 50 174 60 176Z" />
    </g>
    <path d="M0 640H1600V860H0Z" fill="#0f62b0" /><path d="M0 690C400 682 1100 700 1600 688V860H0Z" fill="#1580c2" />
    <path d="M0 748C360 734 1100 760 1600 742V880H0Z" fill="#2fa7c9" /><path d="M0 800C380 784 1080 816 1600 792V900H0Z" fill="#6fd0cf" />
    <path d="M1180 640C1240 604 1300 596 1360 606C1420 580 1500 578 1600 600V640Z" fill="#5f9ad0" />
    <path d="M0 372C90 344 190 372 262 420C348 470 420 560 470 690L486 744C320 760 140 752 0 760Z" fill="#6f9f3f" />
    <path d="M0 372C90 344 190 372 262 420C300 440 334 470 366 510C240 440 110 420 0 440Z" fill="#8dbb4d" />
    <path d="M300 700C360 690 430 690 474 700L486 744C320 760 140 752 0 760V716C100 726 210 706 300 700Z" fill="#c98f5c" /><path d="M474 700L486 744C420 750 360 753 300 755C360 740 420 724 474 700Z" fill="#96623f" />
    <g><path d="M112 300H146V450H112Z" fill="#fff4df" /><path d="M135 300H146V450H135Z" fill="#d9a98c" /><path d="M106 302C106 272 152 272 152 302Z" fill="#2f8f83" /><path d="M129 262V280" stroke="#2f8f83" strokeWidth="5" /><path d="M122 322H136V350H122Z" fill="#2d5d78" /></g>
    {houses.map((box, i) => <House key={i} box={box} i={i} />)}
    <g fill="#4c7f2c"><circle cx="112" cy="600" r="20" /><circle cx="250" cy="600" r="17" /><circle cx="354" cy="610" r="18" /><circle cx="22" cy="566" r="17" /><circle cx="436" cy="700" r="20" /><circle cx="206" cy="712" r="18" /></g>
    <Sail x={1412} y={690} s={0.62} a="#fff8ea" b="#e9685a" />
    <Sail x={1190} y={716} s={1.06} a="#f7c41f" b="#ef4b3a" />
    <Sail x={560} y={652} s={0.36} a="#fff8ea" b="#1f55c4" />
    <path d="M0 846C260 812 520 840 800 838C1100 836 1340 806 1600 836V1000H0Z" fill="#fff8ea" />
    <path d="M0 860C260 828 520 854 800 852C1100 850 1340 822 1600 850V1000H0Z" fill="#fbdc9d" />
    <path d="M0 930C300 900 520 940 800 934C1100 928 1340 900 1600 926V1000H0Z" fill="#f3c67c" />
    <Lounger x={86} y={914} color="#1f55c4" />
    <Parasol x={318} y={930} s={1.12} tilt={-9} color="#ef4b3a" dark="#c5303a" />
    <Parasol x={1240} y={938} s={1.2} tilt={8} color="#1f55c4" dark="#173f97" />
    <Lounger x={1512} y={922} flip color="#ef4b3a" />
    <g transform="translate(470 930)"><circle r="30" fill="#fff8ea" /><path d="M0 -30C16 -16 16 16 0 30C30 30 30 -30 0 -30ZM0 -30C-16 -16 -16 16 0 30C-6 30 -18 26 -24 18C-32 4 -30 -14 -20 -22C-14 -28 -6 -30 0 -30Z" fill="#f7a01f" /></g>
    <path d="M1620 6C1520 34 1400 20 1240 -20M1480 26C1500 80 1516 110 1522 150M1392 18V80" fill="none" stroke="#7a5230" strokeWidth="12" strokeLinecap="round" />
    {leaves.map(([x, y, r, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <path d="M0 0C24 -30 72 -30 104 0C72 28 24 28 0 0Z" fill="#3c7a35" /><path d="M0 0C24 -30 72 -30 104 0Z" fill="#5d9c3f" />
      </g>
    ))}
    {lemons.map(([x, y, r]) => (
      <svg key={x} x={x - 74} y={y - 74} width="148" height="148" viewBox="0 0 100 100" overflow="visible"><g transform={`rotate(${r} 50 50)`}><use href="#sym-lemon" /></g></svg>
    ))}
    {/* Bonus rounds: the evening festival */}
    <BonusLight on={bonus}>
      <rect width="1600" height="1000" fill="#0b1550" opacity=".72" />
      <path d="M690 640H910L980 700H620ZM600 716H1000L1040 760H560ZM540 776H1060L1100 812H500Z" fill="#ffe9b0" opacity=".3" />
      <g fill="#ffe08a">
        {houses.flatMap(([x, y, w, h], i) => {
          const cols = w > 72 ? 3 : 2;
          const gap = w / (cols + 0.35);
          return Array.from({ length: cols * Math.floor(h / 40) }, (_, n) => (i + n) % 3 > 0 && (
            <rect key={`${i}-${n}`} x={x + gap * 0.32 + (n % cols) * gap} y={y + 14 + Math.floor(n / cols) * 36} width="11" height="18" />
          ));
        })}
        <path d="M122 322H136V350H122Z" />
      </g>
      {fireworks.map((burst) => <Firework key={burst[0]} burst={burst} />)}
      <path d="M-10 520Q230 640 500 610M1100 610Q1370 640 1610 520" fill="none" stroke="#2a1a3a" strokeWidth="4" />
      {lanterns.map(([x, y, color]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle cy="22" r="62" fill={color} opacity=".2" /><ellipse cy="22" rx="25" ry="29" fill={color} /><path d="M-12 -4Q-22 22 -12 48M0 -7V51M12 -4Q22 22 12 48" fill="none" stroke="#fff6d8" strokeWidth="2.500" opacity=".7" /><path d="M-9 -10H9V-4H-9ZM-9 48H9V54H-9Z" fill="#6b2a3a" />
        </g>
      ))}
    </BonusLight>
  </Backdrop>
);

export const riviera: Theme = {
  id: 'riviera',
  name: 'Cala Bella',
  signSize: 78,
  Scene,
  colors: {
    enamelLight: '#fff09a', enamel: '#fbc91f', enamelDark: '#e0930f', enamelDeep: '#a85f0c', onEnamel: '#173f97',
    ring: '#1f55c4', ringDark: '#122f78', bulb: '#fff8d6', bulbOff: '#7fa8ee',
    panel: '#fff8ea', panelShade: '#e4c9a0', ink: '#14306f',
    action: '#ef4b3a', actionLight: '#ff9a80', actionDark: '#a92a34', onAction: '#fff8ea',
    sign: '#fff8ea', signShade: '#d9b98c', signText: '#1f55c4', signTextShadow: '#ffc9b8', star: '#ef4b3a',
    groundShadow: '#c48a45', backdrop: '#f3c67c',
  },
};
