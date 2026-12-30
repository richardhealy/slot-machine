import { Backdrop, BonusLight, Bulbs, Halo, Palm, Stars } from './scenery';
import type { SceneProps, Theme } from './types';

const Saguaro = ({ x, y, s, fill, light }: { x: number; y: number; s: number; fill: string; light: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    <g stroke={fill} strokeWidth="30">
      <path d="M0 20V-190" /><path d="M0 -60H-34Q-52 -60 -52 -78V-118" strokeWidth="23" /><path d="M0 -92H36Q54 -92 54 -110V-160" strokeWidth="23" />
    </g>
    <path d="M10 -20V-188M61 -108V-158M-45 -78V-116" stroke={light} strokeWidth="4" />
  </g>
);

const Motel = () => (
  <g transform="translate(1090 616)">
    <path d="M40 40H520V170H40Z" fill="#8a2f3f" />
    <path d="M40 40H520V66H40Z" fill="#4f1833" />
    <path d="M0 6L540 -34V8L0 44Z" fill="#24a89c" /><path d="M0 34L540 -4V10L0 46Z" fill="#0f6f72" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${62 + i * 118} 74)`}>
        <rect width="34" height="96" fill={['#24a89c', '#ffc34d', '#f4643f', '#24a89c'][i]} /><circle cx="27" cy="52" r="2.500" fill="#fff1d0" />
        <rect x="44" y="4" width="52" height="46" fill={i === 2 ? '#5b1d3a' : '#ffe39a'} />
        <path d={i === 2 ? 'M44 4H96V50H44Z' : 'M44 4H60L52 50H44ZM96 4H80L88 50H96Z'} fill={i === 2 ? '#6d2440' : '#f7a54a'} />
        <path d="M70 4V50" stroke="#4f1833" strokeWidth="3" />
      </g>
    ))}
  </g>
);

const Pylon = () => (
  <g>
    <path d="M232 300H250V872H232ZM312 300H330V872H312Z" fill="#f3d9ae" /><path d="M243 300H250V872H243ZM323 300H330V872H323Z" fill="#b98a78" />
    <path d="M206 742V392C206 308 262 262 344 262C444 262 500 322 500 402" fill="none" stroke="#0c5a60" strokeWidth="50" transform="translate(7 7)" />
    <path d="M206 742V392C206 308 262 262 344 262C444 262 500 322 500 402" fill="none" stroke="#1fa79b" strokeWidth="50" />
    <path d="M452 392H562L507 486Z" fill="#0c5a60" /><path d="M446 384H554L500 478Z" fill="#1fa79b" />
    <Bulbs d="M206 734V392C206 308 262 262 344 262C444 262 500 322 500 402V446" count={30} size={15} on="#fff0a8" off="#e08a35" />
    {[...'MOTEL'].map((letter, i) => (
      <g key={letter} transform={`translate(${292 + (i % 2 ? 7 : -7)} ${374 + i * 76}) rotate(${i % 2 ? 5 : -5})`}>
        <rect x="-33" y="-31" width="72" height="72" rx="9" fill="#5b1a35" /><rect x="-36" y="-36" width="72" height="72" rx="9" fill="#fff1d0" />
        <text textAnchor="middle" y="21" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="60" fill="#c72f31">{letter}</text>
      </g>
    ))}
    <g transform="translate(206 232)">
      {[0, 30, 60, 90, 120, 150].map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={i % 2 ? 'M-54 0L0 -4L54 0L0 4Z' : 'M-88 0L0 -6L88 0L0 6Z'} fill="#fff1d0" />
          {i % 2 === 0 && <><circle cx="88" r="7" fill="#ffc34d" /><circle cx="-88" r="7" fill="#ffc34d" /></>}
        </g>
      ))}
      <circle r="19" fill="#e0412f" /><circle cx="-4" cy="-4" r="11" fill="#ff8a5c" />
    </g>
  </g>
);

const Convertible = () => (
  <g transform="translate(1108 806) scale(1.18)">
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

const nightStars = Array.from({ length: 60 }, (_, i) => [(i * 467 + 31) % 1600, (i * 211 + 17) % 540, 1.6 + (i % 4) * 0.8]);

const Scene = ({ bonus }: SceneProps) => (
  <Backdrop>
    <rect width="1600" height="1000" fill="#4a1238" />
    <Halo x={800} y={600} rings={[[960, '#6f1b40'], [810, '#9a2742'], [665, '#c73c3d'], [535, '#e65d3c'], [420, '#f58545'], [318, '#ffce73']]} />
    <Stars fill="#ffdca0" at={[[70, 90, 17], [212, 60, 9], [150, 176, 7], [418, 76, 12], [560, 34, 7], [60, 330, 9], [1010, 40, 8], [1184, 84, 13], [1330, 40, 8], [1424, 150, 18], [1548, 70, 10], [1290, 190, 7], [1530, 292, 8]]} />
    <path d="M0 640L70 628L98 548H214L236 588H300L326 652L470 672L560 660L590 604H664L690 668L900 676L948 612H1030L1050 560H1168L1196 640L1330 654L1366 574H1510L1534 622L1600 636V780H0Z" fill="#b2383f" />
    <path d="M98 548H214L236 588H300L304 598H230L210 560H94ZM590 604H664L668 614H586ZM948 612H1030L1050 560H1168L1172 572H1058L1038 624H940ZM1366 574H1510L1534 622L1538 632H1524L1504 586H1362Z" fill="#ffb469" />
    <path d="M0 702L120 684L150 640H330L372 690L560 712L1010 716L1240 690L1290 660H1420L1460 696L1600 704V830H0Z" fill="#7c2541" />
    <path d="M0 748C300 722 520 730 800 734C1080 738 1330 726 1600 744V1000H0Z" fill="#4b1737" />
    <path d="M770 734H830L1420 1000H180Z" fill="#33102c" />
    <path d="M770 734L180 1000H212L774 734ZM830 734L1420 1000H1388L826 734Z" fill="#f2a25a" />
    <path d="M0 836C140 816 260 822 390 846L250 1000H0ZM1600 822C1450 800 1300 812 1190 838L1390 1000H1600Z" fill="#5d1d3d" />
    <Motel />
    <Palm x={1066} y={800} height={330} lean={26} scale={0.74} trunk="#3a1029" leaf="#1d5a55" leafLight="#2a7d70" />
    <Palm x={1560} y={840} height={560} lean={-46} scale={1.15} trunk="#3a1029" leaf="#174a4a" leafLight="#24706a" />
    <Pylon />
    <Saguaro x={66} y={850} s={1.15} fill="#1d5a55" light="#ffb469" />
    <Saguaro x={446} y={816} s={0.55} fill="#1d5a55" light="#ffb469" />
    <Convertible />
    <path d="M0 958C60 912 110 930 142 952C180 906 262 914 300 966C330 948 366 960 380 1000H0ZM1600 948C1550 916 1500 930 1480 956C1440 930 1396 950 1380 1000H1600Z" fill="#260b24" />
    <path d="M56 968L30 900M56 968L52 884M56 968L78 896M56 968L100 916" stroke="#1d5a55" strokeWidth="9" strokeLinecap="round" />
    {/* Bonus rounds: night falls, and everything with a plug switches on */}
    <BonusLight on={bonus}>
      <rect width="1600" height="1000" fill="#0c0930" opacity=".76" />
      <g fill="#fff4cf">{nightStars.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      <path d="M1232 94A58 58 0 1 1 1160 168A46 46 0 0 0 1232 94Z" fill="#fff4cf" />
      <linearGradient id="starlite-beam" gradientUnits="userSpaceOnUse" x1="1128" x2="620"><stop offset="0" stopColor="#fff2b8" stopOpacity=".7" /><stop offset="1" stopColor="#fff2b8" stopOpacity="0" /></linearGradient>
      <path d="M1128 868L620 794V1000L1128 884Z" fill="url(#starlite-beam)" />
      <circle cx="1126" cy="875" r="13" fill="#fffbe6" />
      <g transform="translate(1090 616)">
        {[0, 1, 3].map((i) => (
          <g key={i} transform={`translate(${62 + i * 118} 74)`}><path d="M38 52H102L128 122H12Z" fill="#ffd873" opacity=".32" /><rect x="44" y="4" width="52" height="46" fill="#ffe9a0" /><path d="M70 4V50" stroke="#a5532f" strokeWidth="3" /></g>
        ))}
        <path d="M4 26L536 -13" stroke="#3df0d6" strokeWidth="13" strokeLinecap="round" opacity=".3" /><path d="M4 26L536 -13" stroke="#c9fff4" strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx="330" cy="500" r="330" fill="#ff8a4a" opacity=".12" /><circle cx="330" cy="500" r="240" fill="#ffb35c" opacity=".12" />
      <Pylon />
    </BonusLight>
  </Backdrop>
);

export const starlite: Theme = {
  id: 'starlite',
  name: 'Starlite',
  signSize: 88,
  Scene,
  colors: {
    enamelLight: '#6fd6c4', enamel: '#118078', enamelDark: '#0b5f60', enamelDeep: '#083f47', onEnamel: '#fff4d9',
    ring: '#d1352f', ringDark: '#7e1a2a', bulb: '#fff0a8', bulbOff: '#e98b3a',
    panel: '#fff1d0', panelShade: '#e2bf8d', ink: '#3b1230',
    action: '#e0412f', actionLight: '#ff8a62', actionDark: '#94202c', onAction: '#fff8e6',
    sign: '#fff1d0', signShade: '#d99c5c', signText: '#d1352f', signTextShadow: '#ffc34d', star: '#ffc34d',
    groundShadow: '#1c0a1c', backdrop: '#33102c',
  },
};
