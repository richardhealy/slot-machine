import { useId } from 'react';
import { Backdrop, BonusLight, Halo, Stars } from './scenery';
import type { SceneProps, Theme } from './types';

const Pine = ({ x, y, s, dark, mid }: { x: number; y: number; s: number; dark: string; mid: string }) => (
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

const Lodge = () => (
  <g transform="translate(1322 836)">
    <path d="M-150 0L0 -300L150 0Z" fill="#7a3a26" /><path d="M0 -300L150 0H64Z" fill="#54241f" />
    <path d="M-84 0V-104H84V0Z" fill="#ffcf66" /><path d="M-60 -122L0 -236L60 -122Z" fill="#ffcf66" />
    <path d="M-84 -56H-24M24 -56H84M-54 -104V0M54 -104V0M0 -236V-122M-34 -170H34" stroke="#54241f" strokeWidth="7" />
    <path d="M-22 0V-88H22V0Z" fill="#b3282f" /><circle cx="13" cy="-42" r="4" fill="#ffe9ad" />
    <circle cy="-62" r="13" fill="#2f6b45" /><circle cy="-62" r="5" fill="#b3282f" />
    <path d="M-92 -118H92V-104H-92Z" fill="#54241f" />
    <path d="M0 -326L176 14C168 26 154 22 148 10L0 -276L-148 10C-154 22 -168 26 -176 14Z" fill="#f4fbf9" /><path d="M0 -326L176 14C168 26 154 22 148 10L0 -276Z" fill="#b5d3d8" />
    <path d="M70 -236V-300H102V-172Z" fill="#8f4a35" /><path d="M64 -312H108V-296H64Z" fill="#f4fbf9" />
    <path className="smoke" d="M86 -320C70 -350 108 -366 92 -400C80 -430 116 -444 104 -478" fill="none" stroke="#9fc9c6" strokeWidth="13" strokeLinecap="round" opacity=".5" />
    <path d="M-84 6H-24L-60 60H-150ZM24 6H84L150 60H60Z" fill="#ffe6a6" opacity=".7" />
  </g>
);

const Snowman = () => (
  <g transform="translate(452 900)">
    <ellipse cx="30" cy="6" rx="92" ry="13" fill="#86b5c1" />
    {[[0, -40, 52], [0, -116, 38], [0, -174, 28]].map(([x, y, r]) => (
      <g key={y}><circle cx={x} cy={y} r={r} fill="#a5cad2" /><path d={`M${x + r * 0.5} ${y - r * 0.86}A${r} ${r} 0 1 0 ${x + r * 0.3} ${y + r * 0.95}A${r * 1.25} ${r * 1.25} 0 0 0 ${x + r * 0.5} ${y - r * 0.86}Z`} fill="#fbfffd" /></g>
    ))}
    <path d="M-36 -124L-96 -160M-82 -152L-90 -176M36 -124L92 -150" stroke="#54241f" strokeWidth="6" strokeLinecap="round" />
    <path d="M-30 -152C-10 -140 12 -140 30 -152L32 -138C12 -126 -12 -126 -32 -138ZM10 -136L30 -92L14 -88L-2 -132Z" fill="#cf3630" />
    <path d="M-34 -194H34V-186H-34ZM-22 -240H22V-190H-22Z" fill="#23303a" /><path d="M-22 -204H22V-194H-22Z" fill="#f0b233" />
    <circle cx="-10" cy="-178" r="3.500" fill="#23303a" /><circle cx="10" cy="-178" r="3.500" fill="#23303a" /><path d="M0 -172L30 -166L0 -162Z" fill="#f0862f" />
    <g fill="#23303a"><circle cy="-118" r="4" /><circle cy="-100" r="4" /></g>
  </g>
);

// Snowflakes on a 1600 x 1000 tile; two tiles scroll past to loop without a seam.
const flakes = Array.from({ length: 70 }, (_, i) => [(i * 397) % 1600, (i * 613) % 1000, 2 + ((i * 7) % 5) * 0.8]);

const Scene = ({ bonus }: SceneProps) => {
  const id = useId();
  return (
    <Backdrop>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#8ff5c0" stopOpacity=".95" /><stop offset=".4" stopColor="#38c9a0" stopOpacity=".55" /><stop offset="1" stopColor="#1c8f93" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#f7a9b8" stopOpacity=".85" /><stop offset=".45" stopColor="#c5649c" stopOpacity=".4" /><stop offset="1" stopColor="#7d4a93" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1600" height="1000" fill="#06252e" />
      <Halo x={800} y={560} rings={[[930, '#0a313a'], [770, '#0f4149'], [630, '#165660'], [500, '#227072'], [388, '#3b8f88']]} />
      <path d="M0 330C120 250 200 390 330 330C470 266 540 300 660 250C800 190 900 300 1010 262C1110 226 1170 320 1290 280C1420 240 1480 320 1600 270V-60C1400 -10 1200 -50 1000 -20C700 20 300 -60 0 -20Z" fill={`url(#${id}a)`} />
      <path d="M0 470C90 420 160 500 260 450C400 384 480 450 620 410C780 364 900 450 1040 410C1140 380 1240 470 1360 420C1450 384 1530 440 1600 400V150C1420 210 1260 140 1080 190C860 250 640 150 420 200C260 236 120 170 0 210Z" fill={`url(#${id}b)`} />
      <circle cx="800" cy="560" r="300" fill="#f7ecc8" />
      <g fill="#e6d5a4"><circle cx="560" cy="470" r="26" /><circle cx="610" cy="640" r="38" /><circle cx="1010" cy="430" r="34" /><circle cx="1050" cy="610" r="20" /><circle cx="700" cy="330" r="22" /></g>
      <Stars fill="#f7ecc8" at={[[80, 70, 10], [240, 130, 6], [420, 60, 12], [600, 60, 7], [900, 50, 8], [1040, 110, 13], [1230, 70, 7], [1390, 90, 11], [1540, 50, 8], [60, 250, 6], [520, 190, 6], [1560, 210, 6]]} />
      {/* Bonus rounds: the northern lights fill the sky */}
      <BonusLight on={bonus}>
        <rect width="1600" height="780" fill="#03141f" opacity=".5" />
        <g className="sway"><path d="M-80 560C90 470 200 600 360 520C520 440 640 560 820 480C980 410 1120 560 1290 470C1440 400 1560 500 1680 440V-80H-80Z" fill={`url(#${id}a)`} /></g>
        <g className="sway" style={{ animationDelay: '-2s', animationDuration: '5.5s' }}><path d="M-80 360C60 300 210 420 390 330C560 250 700 380 880 290C1060 210 1180 350 1350 270C1480 210 1580 300 1680 250V-120H-80Z" fill={`url(#${id}b)`} /></g>
        <g className="sway" style={{ animationDelay: '-3s', animationDuration: '4.6s' }}><path d="M-80 250C100 180 220 300 420 220C600 150 760 270 940 190C1120 120 1260 250 1420 180C1540 130 1600 200 1680 160V-160H-80Z" fill={`url(#${id}a)`} /></g>
        <Stars fill="#fffbe8" at={[[180, 120, 16], [360, 210, 10], [500, 90, 13], [1120, 190, 11], [1300, 130, 17], [1470, 220, 12]]} />
        {[[420, 150, 0], [1240, 120, 1.1], [240, 330, 2.1], [1480, 300, 2.7]].map(([x, y, delay]) => (
          <g key={x} transform={`translate(${x} ${y})`}><g className="shooting" style={{ animationDelay: `${delay}s` }}><path d="M0 0L170 -98L6 7Z" fill="#fff6d0" /><circle r="7" fill="#fff" /></g></g>
        ))}
      </BonusLight>
      <path d="M-40 760L170 470L250 560L330 498L560 770ZM1040 770L1220 540L1300 600L1420 450L1660 760Z" fill="#c4dde0" />
      <path d="M170 470L250 560L330 498L560 770H300L250 640L200 690ZM1420 450L1660 760H1400L1440 620ZM1220 540L1300 600L1250 700L1240 770H1200Z" fill="#5f98a6" />
      <path d="M0 780C160 700 330 740 470 762C640 786 700 740 800 744C960 748 1080 790 1220 756C1370 722 1500 730 1600 760V1000H0Z" fill="#8dbdc8" />
      {[[40, 800, 0.62], [130, 786, 0.74], [330, 790, 0.6], [400, 800, 0.7], [520, 800, 0.5], [1080, 800, 0.58], [1160, 806, 0.72], [1500, 800, 0.8]].map(([x, y, s]) => <Pine key={x} x={x} y={y} s={s} dark="#12454a" mid="#1d6660" />)}
      <path d="M0 846C200 790 380 820 560 836C760 852 900 822 1080 826C1280 830 1440 800 1600 836V1000H0Z" fill="#cfe5e8" />
      <Lodge />
      <Pine x={224} y={900} s={1.5} dark="#0d3a3f" mid="#195a55" />
      <Pine x={1556} y={910} s={1.35} dark="#0d3a3f" mid="#195a55" />
      <Pine x={66} y={950} s={1.95} dark="#0a2f35" mid="#154c49" />
      <path d="M0 926C220 876 420 900 620 908C860 918 1080 884 1300 896C1420 902 1520 890 1600 910V1000H0Z" fill="#f2faf8" />
      <path d="M420 1000C560 944 1040 940 1210 1000Z" fill="#cfe5e8" />
      <Snowman />
      <g className="snowfall" fill="#fff">
        {[0, -1000].map((dy) => <g key={dy} transform={`translate(0 ${dy})`}>{flakes.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>)}
      </g>
    </Backdrop>
  );
};

export const aurora: Theme = {
  id: 'aurora',
  name: 'North Star',
  signSize: 80,
  Scene,
  colors: {
    enamelLight: '#ff9a84', enamel: '#cf3630', enamelDark: '#9a1f2b', enamelDeep: '#641322', onEnamel: '#fff6e2',
    ring: '#14555a', ringDark: '#08333a', bulb: '#fff3b8', bulbOff: '#5fae9f',
    panel: '#fff6e2', panelShade: '#d9c49c', ink: '#0f3a40',
    action: '#f0b233', actionLight: '#ffe08a', actionDark: '#a8690f', onAction: '#4a1a10',
    sign: '#fff6e2', signShade: '#b9a980', signText: '#14555a', signTextShadow: '#f7c9b0', star: '#f0b233',
    groundShadow: '#8fb9c4', backdrop: '#f2faf8',
  },
};
