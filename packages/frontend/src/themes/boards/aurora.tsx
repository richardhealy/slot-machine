import { Halo, Pine, Ridge, Stars } from '../scenery';
import type { GroundProps, ThemeBoard } from '../types';

const peak = '#cfe6ea';
const shade = '#8fb9c6';

const Mountain = ({ x, y, s, fill, side }: { x: number; y: number; s: number; fill: string; side: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 0L0 -170L150 0Z" fill={fill} /><path d="M0 -170L150 0H20L34 -70Z" fill={side} />
    <path d="M0 -170L48 -116L30 -122L18 -104L2 -120L-16 -102L-26 -122L-48 -116Z" fill="#f4fbf9" />
  </g>
);

const Ground = ({ w, h, horizon, goal }: GroundProps) => (
  <g>
    <rect width={w} height={h} fill="#06252e" />
    <Halo x={goal.x} y={goal.y - 60} rings={[[540, '#0a313a'], [410, '#0f4149'], [300, '#165660'], [205, '#227072']]} />
    <g fill="none" strokeLinecap="round">
      <path d={`M-20 150C${w * 0.16} 60 ${w * 0.26} 190 ${w * 0.44} 100S${w * 0.74} 20 ${w + 20} 110`} stroke="#38c9a0" strokeWidth="56" opacity=".28" /><path d={`M-20 164C${w * 0.16} 76 ${w * 0.26} 204 ${w * 0.44} 116S${w * 0.74} 36 ${w + 20} 126`} stroke="#8ff5c0" strokeWidth="18" opacity=".6" />
      <path d={`M-20 92C${w * 0.2} 24 ${w * 0.32} 120 ${w * 0.5} 48S${w * 0.8} -10 ${w + 20} 50`} stroke="#f7a9b8" strokeWidth="22" opacity=".35" />
    </g>
    <Stars fill="#f7ecc8" at={[[54, 200, 6], [w * 0.2, 96, 5], [w * 0.36, 178, 8], [w * 0.52, 150, 5], [w * 0.62, 60, 9], [w * 0.94, 170, 6]]} />
    <Mountain x={w * 0.13} y={horizon + 26} s={0.72} fill="#2f6f7a" side="#1f5663" /><Mountain x={w * 0.36} y={horizon + 26} s={0.95} fill="#3a7f88" side="#25616d" />
    <Ridge w={w} h={h} y={horizon + 14} wave={12} fill="#a9d0d8" />
    <Ridge w={w} h={h} y={horizon + (h - horizon) * 0.34} wave={17} shift={60} fill="#c4e0e4" />
    <Ridge w={w} h={h} y={horizon + (h - horizon) * 0.68} wave={20} shift={10} fill="#dff0f0" />
  </g>
);

/** The summit with its beacon. */
const Destination = () => (
  <g>
    <path d="M-200 44L-118 -34L-84 -14L-6 -112L26 -92L62 -58L92 -66L180 44Z" fill={peak} /><path d="M-6 -112L26 -92L62 -58L92 -66L180 44H44L58 -10L10 -40Z" fill={shade} />
    <path d="M-200 44L-118 -34L-108 6L-140 44ZM-84 -14L-6 -112L-26 -46L-60 -20Z" fill="#f8fdfc" />
    <path d="M-6 -112L-96 -190H84Z" fill="#fff3b8" opacity=".32" />
    <path d="M-16 -108L-10 -140H-2L4 -108Z" fill="#7a3a26" /><path d="M-20 -140H8L2 -152H-14Z" fill="#54241f" />
    <path d="M-6 -188C8 -172 10 -160 4 -152H-16C-24 -164 -12 -170 -6 -188Z" fill="#ff9a3d" /><path d="M-6 -174C0 -166 2 -158 -2 -152H-11C-14 -160 -8 -164 -6 -174Z" fill="#fff3b8" />
  </g>
);

const Cabin = ({ x = 0, s = 1 }: { x?: number; s?: number }) => (
  <g transform={`translate(${x} -8) scale(${s})`}>
    <path d="M-42 0V-44H42V0Z" fill="#8f4a35" /><path d="M16 0V-44H42V0Z" fill="#6d3529" /><path d="M-42 -14H42M-42 -29H42" stroke="#54241f" strokeWidth="2.500" />
    <path d="M-34 -36H-12V-16H-34ZM12 -36H34V-16H12Z" fill="#ffcf66" /><path d="M-56 -38L0 -80L56 -38L46 -34L0 -66L-46 -34Z" fill="#f4fbf9" /><path d="M-40 -42L0 -68L40 -42Z" fill="#7a3a26" />
  </g>
);

const Bell = ({ x, s, fill, dark }: { x: number; s: number; fill: string; dark: string }) => (
  <g transform={`translate(${x} -78) scale(${s})`}><path d="M-15 26C-10 18 -12 0 0 0S10 18 15 26Z" fill={fill} /><path d="M0 0C12 0 10 18 15 26H4C6 16 4 6 0 0Z" fill={dark} /><circle cy="29" r="4.500" fill={dark} /></g>
);

const Snow = () => <g><path d="M-36 0C-30 -18 -12 -14 -4 -22C8 -30 28 -18 36 0Z" fill="#f8fdfc" /><path d="M8 -23C20 -22 32 -14 36 0H18Z" fill="#a9cdd6" /></g>;

export const auroraBoard: ThemeBoard = {
  title: 'Climb to the North Star',
  goal: 'Reach the summit before the lantern burns out.',
  fuel: {
    one: 'candle', many: 'candles',
    Icon: () => <><path d="M12 0C16.500 4.500 16 8 12 9.500C8 8 7.500 4.500 12 0Z" fill="#f0862f" /><path d="M6.500 11H17.500V23H6.500Z" fill="#cf3630" /><path d="M14 11H17.500V23H14Z" fill="#9a1f2b" /><path d="M6.500 11H17.500V15C16 17 14.500 13.500 12.500 15.500C10.500 17.500 8.500 13.500 6.500 15Z" fill="#ffe08a" /></>,
  },
  places: [
    { name: 'The lodge', line: 'The sleigh is packed and the lantern is lit.' },
    { name: 'Snowman', line: 'Somebody left coins in the hat.' },
    { name: 'Frozen pond', line: 'You win the race on skates.' },
    { name: 'Candle maker', line: 'One more candle for the road.' },
    { name: 'Toy shop', line: 'You deliver a parcel on the way, and get a tip.' },
    { name: 'Reindeer trail', line: 'Your reindeer knows a quicker way up.' },
    { name: 'Fox den', line: 'A fox trades you something shiny for a biscuit.' },
    { name: 'Northern lights', line: 'You stop the sleigh, and the whole sky puts on a show.' },
    { name: 'Owl post', line: 'There is a letter for you, with money in it.' },
    { name: 'Avalanche', line: 'The snow slides, and you slide with it, down to the fox den.' },
    { name: 'Warm hut', line: 'Someone left a spare candle on the table.' },
    { name: 'Ice carvers', line: 'Your swan takes second prize.' },
    { name: 'Ice cave', line: 'There are coins frozen into the walls.' },
    { name: 'Troll bridge', line: 'For once, the troll pays you.' },
    { name: 'Hot spring', line: 'You warm your feet and find a purse among the towels.' },
    { name: 'Mountain choir', line: 'You sing along, and get a share of the collection.' },
    { name: 'Bell tower', line: 'Ring a bell and see what falls out.' },
    { name: 'Thin ice', line: 'It creaks. You turn round and go back to the troll bridge.' },
    { name: 'Shooting star', line: 'It lands in the lantern and burns like new.' },
    { name: 'The last ridge', line: 'Climbers before you left a box of coins here.' },
  ],
  arrived: { name: 'The summit!', line: 'You light the beacon, and the whole valley lights up below you.' },
  stranded: { name: 'The lantern goes out', line: 'You turn the sleigh round and glide home by starlight.' },
  trail: { edge: '#7fb0bf', road: '#f8fdfc', line: '#b5d3d8', done: '#cf3630' },
  Ground,
  Destination,
  landmarks: {
    0: <Cabin s={1.05} />,
    1: <g transform="translate(-2 -14)">{[[0, -14, 25], [0, -48, 17]].map(([x, y, r]) => <g key={y}><circle cx={x} cy={y} r={r} fill="#8fb9c6" /><circle cx={x - 3} cy={y - 2} r={r - 3} fill="#fbfffd" /></g>)}<path d="M-19 -60H19V-65H-19ZM-12 -84H12V-64H-12Z" fill="#23303a" /><path d="M0 -50L20 -46L0 -43Z" fill="#f0862f" /><circle cx="-6" cy="-53" r="2.300" fill="#23303a" /><circle cx="7" cy="-53" r="2.300" fill="#23303a" /><path d="M-22 -26L-52 -44M22 -26L52 -44" stroke="#54241f" strokeWidth="4" strokeLinecap="round" /></g>,
    2: <g><ellipse cy="-12" rx="80" ry="38" fill="#7cc3d4" /><ellipse cy="-14" rx="72" ry="32" fill="#a7dfe8" /><path d="M-56 -22C-36 -40 -10 -40 6 -36M30 -34C46 -30 56 -22 58 -14" fill="none" stroke="#e9fbfc" strokeWidth="4" strokeLinecap="round" /></g>,
    3: <g>{[[-34, 42], [36, 52], [0, 34]].map(([x, h]) => <g key={x} transform={`translate(${x} -20)`}><path d={`M-8 0V${-h}H8V0Z`} fill="#cf3630" /><path d={`M2 0V${-h}H8V0Z`} fill="#9a1f2b" /><path d={`M0 ${-h - 22}C9 ${-h - 12} 8 ${-h - 4} 0 ${-h}C-8 ${-h - 4} -9 ${-h - 12} 0 ${-h - 22}Z`} fill="#ffb03d" /></g>)}</g>,
    4: <g><Cabin /><path d="M-22 -70H22V-54H-22Z" fill="#cf3630" /><text y="-57.500" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="14" fill="#fff6e2">TOYS</text></g>,
    5: <g><path d="M-34 -10V-60M34 -10V-60" stroke="#54241f" strokeWidth="5" /><path d="M-52 -80H38L56 -66L38 -52H-52Z" fill="#7a3a26" /><path d="M-52 -84H38L56 -70L38 -56H-52Z" fill="#a65c3e" /><path d="M-54 -90C-40 -94 20 -94 40 -88L46 -81C30 -85 -30 -86 -54 -81Z" fill="#f8fdfc" /><g fill="#fff6e2"><ellipse cx="-22" cy="-70" rx="5" ry="8" transform="rotate(12 -22 -70)" /><ellipse cx="-11" cy="-70" rx="5" ry="8" transform="rotate(-12 -11 -70)" /><ellipse cx="14" cy="-70" rx="5" ry="8" transform="rotate(12 14 -70)" /><ellipse cx="25" cy="-70" rx="5" ry="8" transform="rotate(-12 25 -70)" /></g></g>,
    6: <g><path d="M-56 -10C-52 -36 -30 -44 -8 -40L-2 -66L10 -52L24 -64L30 -38C44 -30 48 -18 46 -10Z" fill="#e8782e" /><path d="M8 -36C18 -28 30 -30 34 -34C40 -26 30 -16 20 -16C10 -18 6 -26 8 -36Z" fill="#fff6e2" /><circle cx="21" cy="-18" r="3.500" fill="#23303a" /><circle cx="11" cy="-41" r="2.600" fill="#23303a" /><circle cx="25" cy="-42" r="2.600" fill="#23303a" /><path d="M-56 -10C-70 -30 -62 -52 -48 -58C-50 -42 -40 -34 -34 -24Z" fill="#e8782e" /><path d="M-48 -58C-50 -48 -46 -42 -42 -38L-58 -36C-60 -46 -56 -54 -48 -58Z" fill="#fff6e2" /></g>,
    7: <g fill="none" strokeLinecap="round"><path d="M-62 -44C-40 -84 -16 -34 8 -66S46 -88 62 -62" stroke="#2fae8f" strokeWidth="22" opacity=".55" /><path d="M-60 -56C-38 -92 -16 -46 8 -76S46 -96 60 -74" stroke="#4fe0a8" strokeWidth="9" /><path d="M-54 -32C-36 -62 -14 -22 8 -48S42 -68 56 -46" stroke="#e58ab0" strokeWidth="6" /></g>,
    8: <g><path d="M-54 -34H54V-26H-54Z" fill="#7a4a34" /><path d="M-22 -36C-28 -76 -18 -88 -20 -96L-6 -88H6L20 -96C18 -88 28 -76 22 -36Z" fill="#8c6248" /><circle cx="-9" cy="-76" r="9.500" fill="#fff6e2" /><circle cx="9" cy="-76" r="9.500" fill="#fff6e2" /><circle cx="-9" cy="-76" r="4.500" fill="#23303a" /><circle cx="9" cy="-76" r="4.500" fill="#23303a" /><path d="M-4 -70H4L0 -61Z" fill="#f0b233" /></g>,
    9: <g><path d="M-66 -30C-70 -52 -48 -60 -40 -56C-36 -80 -4 -88 8 -72C24 -86 52 -74 50 -56C66 -56 70 -38 60 -28Z" fill="#8fb9c6" /><path d="M-66 -34C-68 -52 -48 -60 -40 -56C-36 -80 -4 -88 8 -72C24 -84 44 -76 48 -62C20 -66 14 -52 -6 -50C-34 -50 -46 -40 -66 -34Z" fill="#fff" /></g>,
    10: <Cabin s={0.95} />,
    11: <g><path d="M-46 -14C-52 -44 -26 -48 -2 -40C10 -46 0 -60 8 -78C16 -94 38 -88 36 -74L50 -66L34 -66C22 -66 34 -44 24 -26L18 -14Z" fill="#7cc3d4" /><path d="M-46 -14C-52 -44 -26 -48 -2 -40C10 -46 0 -60 8 -78C14 -90 26 -90 32 -84C16 -84 18 -62 14 -44C4 -30 -20 -36 -34 -26Z" fill="#d6f4f8" /></g>,
    12: <g><path d="M-68 -6L-44 -66L-24 -52L0 -96L28 -58L46 -68L70 -6Z" fill="#7cc3d4" /><path d="M0 -96L28 -58L46 -68L70 -6H34L14 -50Z" fill="#4f9db4" /><path d="M-44 -66L-24 -52L0 -96L-10 -50L-34 -40Z" fill="#d6f4f8" /><path d="M-30 -6C-30 -44 -14 -54 0 -54S30 -44 30 -6Z" fill="#123f52" /></g>,
    13: <g><path d="M-78 -14C-50 -72 50 -72 78 -14H56C36 -50 -36 -50 -56 -14Z" fill="#8a8f96" /><path d="M-78 -14C-50 -72 50 -72 78 -14L70 -14C44 -62 -44 -62 -70 -14Z" fill="#c4cbd0" />{[-40, -14, 14, 40].map((x) => <path key={x} d={`M${x} ${-50 - (x * x) / -180 - 6}V${-70 + (x * x) / 180}`} stroke="#54241f" strokeWidth="5" />)}</g>,
    14: <g fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".95"><path d="M-36 -48C-48 -60 -26 -70 -38 -86M0 -50C-12 -64 12 -74 0 -92M36 -48C24 -60 48 -70 36 -86" /></g>,
    15: <g>{[[-36, '#cf3630', -50], [36, '#f0b233', -50], [0, '#2f7a60', -60]].map(([x, fill, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-17 44C-18 14 -10 8 0 8S18 14 17 44Z" fill={fill as string} /><circle r="12" fill="#e8b48c" /><path d="M-13 -2C-13 -20 13 -20 13 -2Z" fill={fill as string} /><circle cy="-17" r="4.500" fill="#fff" /><ellipse cy="4" rx="3" ry="4" fill="#54241f" /></g>)}</g>,
    16: <g><path d="M-54 -8V-96M54 -8V-96" stroke="#7a3a26" strokeWidth="8" /><path d="M-66 -92L0 -112L66 -92V-82H-66Z" fill="#f4fbf9" /><path d="M-60 -84H60V-76H-60Z" fill="#54241f" /><Bell x={-30} s={0.86} fill="#ffc62e" dark="#c9821a" /><Bell x={30} s={0.86} fill="#ffc62e" dark="#c9821a" /></g>,
    17: <g><ellipse cy="-8" rx="72" ry="44" fill="#4f9db4" /><ellipse cy="-10" rx="64" ry="38" fill="#a7dfe8" /><path d="M-54 -26L-30 -36L-20 -28L2 -44L16 -34L50 -30M-30 -36L-34 -46M2 -44L4 -48" fill="none" stroke="#123f52" strokeWidth="3.500" /></g>,
    18: <g><path d="M-64 -98L-4 -66L-14 -56Z" fill="#fff3b8" opacity=".75" /><path d="M8 -84L14 -66L33 -64L18 -52L24 -34L8 -45L-8 -34L-2 -52L-17 -64L2 -66Z" fill="#ffc62e" /><path d="M8 -84L14 -66L33 -64L18 -52L24 -34L8 -45Z" fill="#e79a22" /></g>,
    19: <g><path d="M0 -14V-94" stroke="#54241f" strokeWidth="5" /><path d="M2 -94L52 -80L2 -64Z" fill="#cf3630" /><path d="M2 -79L52 -80L2 -64Z" fill="#9a1f2b" /></g>,
  },
  decor: [
    <Pine x={0} y={0} s={0.3} dark="#1d5a4c" mid="#2f7a60" />,
    <Snow />,
    <g><Pine x={-16} y={0} s={0.24} dark="#1d5a4c" mid="#2f7a60" /><Pine x={20} y={3} s={0.17} dark="#1d5a4c" mid="#2f7a60" /></g>,
    <g><path d="M-22 0C-26 -20 -14 -24 -8 -20L-12 -40L-2 -24L6 -42L6 -20C18 -16 22 -8 20 0Z" fill="#fff" /><path d="M6 -20C18 -16 22 -8 20 0H6Z" fill="#a9cdd6" /><circle cx="3" cy="-14" r="2.200" fill="#23303a" /></g>,
    <Pine x={0} y={0} s={0.22} dark="#1d5a4c" mid="#2f7a60" />,
    <g><path d="M-30 0L-18 -22L2 -30L24 -16L32 0Z" fill="#7f97a3" /><path d="M2 -30L24 -16L32 0H10Z" fill="#5f7885" /><path d="M-18 -22L2 -30L24 -16C14 -20 8 -14 0 -20C-6 -14 -12 -20 -18 -22Z" fill="#fff" /></g>,
  ],
  Piece: () => (
    <g>
      <path d="M-6 -30H30" stroke="#54241f" strokeWidth="2.500" />
      <g>
        <path d="M24 -2L26 -20M32 -2L31 -20M46 -2L43 -20M54 -4L48 -20" stroke="#5e3325" strokeWidth="4" strokeLinecap="round" />
        <path d="M20 -28C20 -38 38 -36 46 -36L52 -54C54 -62 66 -60 70 -52C68 -47 62 -48 60 -46L56 -26C52 -16 24 -16 20 -28Z" fill="#9a5b3a" /><path d="M20 -28C24 -22 46 -20 57 -28L56 -26C52 -16 24 -16 20 -28Z" fill="#7a4028" />
        <path d="M54 -58C46 -64 48 -74 44 -80M48 -70L38 -72M58 -59C60 -68 56 -74 60 -82M58 -71L67 -76" fill="none" stroke="#54241f" strokeWidth="3" strokeLinecap="round" /><circle cx="70" cy="-51" r="3.600" fill="#e23b32" /><circle cx="61" cy="-53" r="1.700" fill="#23303a" />
        <path d="M46 -36L52 -34L54 -24L47 -22Z" fill="#cf3630" />
      </g>
      <g transform="translate(-34 0)">
        <path d="M-30 -2H30C38 -2 40 -8 36 -12" fill="none" stroke="#f0b233" strokeWidth="4" strokeLinecap="round" /><path d="M-18 -2V-12M18 -2V-12" stroke="#f0b233" strokeWidth="3" />
        <path d="M-32 -46C-24 -48 -22 -36 -14 -32H20C28 -32 28 -40 34 -40C38 -24 30 -10 20 -10H-20C-34 -14 -34 -34 -32 -46Z" fill="#cf3630" /><path d="M-31 -26C-28 -16 -24 -12 -20 -10H20C28 -10 34 -18 35 -28C22 -20 -14 -18 -31 -26Z" fill="#9a1f2b" />
        <path d="M-10 -32C-12 -50 4 -54 10 -44L14 -32Z" fill="#14555a" /><circle cx="2" cy="-56" r="8" fill="#e8b48c" /><path d="M-7 -57C-8 -70 10 -72 11 -58L-4 -55Z" fill="#cf3630" /><circle cx="-8" cy="-66" r="3.600" fill="#fff" />
        <path d="M27 -40V-62H38" fill="none" stroke="#54241f" strokeWidth="2.500" /><circle cx="38" cy="-52" r="15" fill="#fff3b8" opacity=".45" /><path d="M33 -59H43V-45H33Z" fill="#ffcf66" stroke="#54241f" strokeWidth="2" />
      </g>
    </g>
  ),
};
