import { Bulbs, Convertible, Halo, Palm, Ridge, Saguaro, Stars } from '../scenery';
import type { GroundProps, ThemeBoard } from '../types';

/** A roadside sign on two legs. */
const Sign = ({ text, fill, color, x = 0, y = -72, w = 92 }: { text: string; fill: string; color: string; x?: number; y?: number; w?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w / 3} 0V62M${w / 3} 0V62`} stroke="#4b1a35" strokeWidth="5" />
    <rect x={-w / 2} y="-22" width={w} height="34" rx="6" fill="#4b1a35" /><rect x={-w / 2} y="-26" width={w} height="34" rx="6" fill={fill} />
    <text y="0" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="25" fill={color}>{text}</text>
  </g>
);

const Mesa = ({ x, y, s, fill, side }: { x: number; y: number; s: number; fill: string; side: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120 0L-84 -52L-70 -118H58L76 -58L128 0Z" fill={fill} /><path d="M58 -118L76 -58L128 0H48L22 -60L30 -118Z" fill={side} />
    <path d="M-70 -118H58V-108H-72Z" fill="#ffb27a" opacity=".7" />
  </g>
);

const Ground = ({ w, h, horizon, goal }: GroundProps) => (
  <g>
    <rect width={w} height={h} fill="#2b1140" />
    <Halo x={goal.x} y={goal.y} rings={[[620, '#3d1650'], [470, '#5e1f59'], [340, '#96305a'], [235, '#d64f4e'], [150, '#f98a4c']]} />
    <Stars fill="#ffe9b8" at={[[60, 78, 8], [170, 128, 5], [w * 0.34, 110, 9], [w * 0.46, 40, 6], [w * 0.57, 120, 5], [w * 0.2, 172, 5], [w * 0.92, 60, 6]]} />
    <Mesa x={w * 0.18} y={horizon + 24} s={0.85} fill="#7a2a55" side="#571d4a" /><Mesa x={w * 0.47} y={horizon + 22} s={0.6} fill="#8d3154" side="#64214b" />
    <Ridge w={w} h={h} y={horizon + 12} wave={9} fill="#a13b4d" />
    <Ridge w={w} h={h} y={horizon + (h - horizon) * 0.33} wave={16} shift={70} fill="#c4524a" />
    <Ridge w={w} h={h} y={horizon + (h - horizon) * 0.66} wave={20} shift={20} fill="#dc6f4a" />
  </g>
);

const towers: [x: number, w: number, h: number, fill: string][] = [
  [-196, 46, 84, '#4a1a5c'], [-156, 40, 122, '#5f2170'], [-60, 44, 150, '#4a1a5c'], [62, 40, 132, '#5f2170'], [100, 46, 98, '#4a1a5c'], [146, 40, 70, '#5f2170'],
];

/** The bright lights: a strip of towers and signs. */
const Destination = () => (
  <g>
    {towers.map(([x, w, h, fill]) => (
      <g key={x}>
        <rect x={x} y={-h} width={w} height={h + 30} fill={fill} /><path d={`M${x + w * 0.72} ${-h}H${x + w}V30H${x + w * 0.72}Z`} fill="#2b1140" opacity=".4" />
        {Array.from({ length: Math.floor(h / 16) * 3 }, (_, i) => (i * 7 + w + h) % 4 !== 0 && <rect key={i} x={x + 6 + (i % 3) * 12} y={-h + 9 + Math.floor(i / 3) * 16} width="6" height="8" fill={(i * 5 + h) % 3 ? '#ffd36b' : '#7ff0dc'} />)}
      </g>
    ))}
    <path d="M-112 30V-104Q-112 -122 -94 -122T-76 -104V30Z" fill="#1fa79b" /><path d="M-90 30V-122Q-76 -120 -76 -104V30Z" fill="#0f6f72" />
    <Bulbs d="M-106 26V-104Q-106 -116 -94 -116T-82 -104V26" count={26} size={6} on="#fff0a8" off="#e08a35" />
    <path d="M4 30V-140H52V30Z" fill="#d1352f" /><path d="M38 -140H52V30H38Z" fill="#94202c" />
    <Bulbs d="M9 26V-134H47V26" count={34} size={6} on="#fff0a8" off="#e98b3a" />
    <g transform="translate(28 -164)">{[0, 45, 90, 135].map((a) => <path key={a} transform={`rotate(${a})`} d="M-28 0L0 -4L28 0L0 4Z" fill="#fff1d0" />)}<circle r="8" fill="#ffc34d" /></g>
  </g>
);

const Cactus = ({ s = 0.4, x = 0 }: { s?: number; x?: number }) => <Saguaro x={x} y={0} s={s} fill="#2c7a5c" light="#7fc790" />;
const Rock = () => <g><path d="M-34 4L-26 -18L-4 -28L20 -20L34 4Z" fill="#8f3547" /><path d="M-4 -28L20 -20L34 4H8Z" fill="#6a2440" /></g>;

export const starliteBoard: ThemeBoard = {
  title: 'Road to the Bright Lights',
  goal: 'Reach the bright lights before the tank runs dry.',
  fuel: {
    one: 'gallon', many: 'gallons',
    Icon: () => <><path d="M4 8L8 4H17V21H4Z" fill="#d1352f" stroke="#7e1a2a" strokeWidth="1.500" strokeLinejoin="round" /><path d="M17 6H20V11L17 13" fill="none" stroke="#7e1a2a" strokeWidth="2" /><path d="M7.500 11L13.500 17.500M13.500 11L7.500 17.500" stroke="#fff1d0" strokeWidth="2" strokeLinecap="round" /></>,
  },
  places: [
    { name: 'Home, sweet home', line: 'The top is down and the tank is full.' },
    { name: 'Lemonade stand', line: 'The whole neighborhood chips in for your trip.' },
    { name: 'Mile 12 Diner', line: 'Pie, coffee, and a forgotten tip under the plate.' },
    { name: 'Last Chance Gas', line: 'They top up the tank on the house.' },
    { name: 'Orange grove', line: 'You sell a crate of oranges out of the trunk.' },
    { name: 'Downhill all the way', line: 'The road drops, the engine sings, and you fly past the next town.' },
    { name: 'Dusty Springs', line: 'The bowling alley still owes you from last summer.' },
    { name: 'Starlite Drive-In', line: 'You roll in just as the double bill begins.' },
    { name: 'Rodeo night', line: 'Eight seconds on the bull. Just about.' },
    { name: 'Dust storm', line: 'You can’t see the road, so you turn back toward Dusty Springs.' },
    { name: 'Windmill ranch', line: 'A rancher has a can of fuel to spare.' },
    { name: 'World’s Biggest Dinosaur', line: 'Your photo of it wins first prize.' },
    { name: 'The old gold mine', line: 'Something is still glittering in there.' },
    { name: 'Cactus Junction', line: 'You guess the height of the tallest cactus to the inch.' },
    { name: 'Car wash', line: 'It turns out there was money under the seat.' },
    { name: 'Moonlight dance hall', line: 'First prize in the jitterbug.' },
    { name: 'The Lucky Horseshoe', line: 'Rub the neon and see what it brings.' },
    { name: 'Flat tire', line: 'The spare is flat too. Back to Cactus Junction for a new one.' },
    { name: 'Roadside mechanic', line: 'A turn of the wrench, and she runs further on every gallon.' },
    { name: 'City limits', line: 'The sky is glowing. You honk, and the whole road honks back.' },
  ],
  arrived: { name: 'The bright lights!', line: 'Every sign on the strip is lit for you. You made it.' },
  stranded: { name: 'Out of gas', line: 'You pull over, put the seat back and watch the stars. What a drive.' },
  trail: { edge: '#e9a35f', road: '#472042', line: '#ffd98a', dash: '16 15', done: '#ffc34d' },
  Ground,
  Destination,
  landmarks: {
    0: <g><path d="M-50 -14V-60H50V-14Z" fill="#ffd9a0" /><path d="M-62 -56L0 -96L62 -56Z" fill="#1fa79b" /><path d="M0 -96L62 -56H18Z" fill="#0f6f72" /><path d="M-40 -18V-48H-18V-18ZM20 -18V-48H42V-18Z" fill="#4b1a35" /></g>,
    1: <g><path d="M-42 -10V-62M42 -10V-62" stroke="#8f3547" strokeWidth="5" /><path d="M-54 -58Q0 -96 54 -58Z" fill="#ffd36b" /><path d="M-54 -58Q-34 -76 -16 -81L-18 -58ZM0 -58V-86Q12 -86 22 -81L18 -58ZM36 -58L40 -70Q48 -66 54 -58Z" fill="#fff6e2" /></g>,
    2: <g><path d="M-58 -10V-46Q-58 -58 -46 -58H46Q58 -58 58 -46V-10Z" fill="#e8f3ee" /><path d="M-58 -30H58V-22H-58Z" fill="#d1352f" /><path d="M-50 -47H50V-34H-50Z" fill="#ffd36b" /><Sign text="DINER" fill="#d1352f" color="#fff1d0" y={-66} w={78} /></g>,
    3: <g><path d="M-44 -10V-62M44 -10V-62" stroke="#f3e6cf" strokeWidth="7" /><path d="M-60 -82H60V-60H-60Z" fill="#fff1d0" /><path d="M-60 -68H60V-60H-60Z" fill="#d1352f" /><text y="-69" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="17" fill="#d1352f">GAS</text></g>,
    4: <g><path d="M-54 -14V-42H54V-14Z" fill="#a8603a" /><path d="M-54 -30H54M-22 -42V-14M22 -42V-14" stroke="#7a3a2c" strokeWidth="4" />{[[-38, -48], [-13, -50], [13, -48], [38, -50], [-26, -64], [0, -67], [26, -64]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="13" fill="#ff9a2e" /><path d={`M${x} ${y - 11}q6 -9 13 -5q-4 7 -13 5`} fill="#2c7a5c" /></g>)}</g>,
    5: <g stroke="#ffe0b0" strokeWidth="5" strokeLinecap="round"><path d="M-62 -46H-8M-40 -60H26M-20 -74H48" /></g>,
    6: <g transform="translate(0 -50) rotate(8)"><path d="M0 -46C13 -46 13 -30 9 -20C20 -4 18 26 11 38H-11C-18 26 -20 -4 -9 -20C-13 -30 -13 -46 0 -46Z" fill="#fff6e2" /><path d="M0 -46C13 -46 13 -30 9 -20C20 -4 18 26 11 38H4C8 10 8 -20 0 -46Z" fill="#e2bf8d" /><path d="M-9 -22H9L11 -15H-11Z" fill="#d1352f" /></g>,
    7: <g><path d="M-40 -8L-34 -34M40 -8L34 -34" stroke="#4b1a35" strokeWidth="6" /><path d="M-62 -94H62V-32H-62Z" fill="#4b1a35" /><path d="M-56 -88H56V-38H-56Z" fill="#dff6f0" /><path d="M-56 -38L-22 -66L4 -46L26 -72L56 -38Z" fill="#7cc9bd" /><circle cx="-34" cy="-74" r="7" fill="#ffc34d" /></g>,
    8: <g><path d="M-52 -10V-52L-30 -80H30L52 -52V-10Z" fill="#b8323c" /><path d="M30 -80L52 -52V-10H24V-80Z" fill="#8a2338" /><path d="M-58 -50L-32 -84H32L58 -50" fill="none" stroke="#fff1d0" strokeWidth="6" strokeLinejoin="round" /><path d="M-14 -66H14V-46H-14Z" fill="#fff1d0" /><path d="M-14 -66L14 -46M14 -66L-14 -46" stroke="#b8323c" strokeWidth="4" /></g>,
    9: <g fill="none" stroke="#ffd9a0" strokeWidth="7" strokeLinecap="round"><path d="M-58 -72H22M-44 -58H58M-54 -44H-10" /><path d="M-70 -58H-66M38 -72H44" /></g>,
    10: <g><path d="M-20 -10L-5 -66H5L20 -10M-15 -30H15M-10 -48H10" fill="none" stroke="#4b1a35" strokeWidth="4" />{[0, 45, 90, 135].map((a) => <path key={a} transform={`translate(0 -68) rotate(${a})`} d="M-27 -4.500H27V4.500H-27Z" fill={a % 90 ? '#e2bf8d' : '#fff1d0'} />)}<circle cy="-68" r="6" fill="#d1352f" /></g>,
    11: <g><path d="M-64 -14C-50 -20 -46 -44 -20 -48C0 -52 10 -46 18 -60C22 -78 26 -94 44 -94C58 -94 64 -84 60 -78C54 -74 44 -78 40 -68C38 -50 40 -30 34 -10H-34C-44 -12 -54 -10 -64 -14Z" fill="#2f9f78" /><path d="M-20 -48C0 -52 10 -46 18 -60C22 -78 26 -94 44 -94C32 -86 32 -64 24 -50C14 -38 -10 -44 -26 -36Z" fill="#7fd6a0" /><circle cx="48" cy="-85" r="2.600" fill="#143d33" /></g>,
    12: <g><path d="M-66 -8L-30 -72L-8 -56L18 -94L66 -8Z" fill="#8f3547" /><path d="M18 -94L66 -8H26L10 -50Z" fill="#6a2440" /><path d="M-24 -10V-44H24V-10Z" fill="#26102e" /><path d="M-29 -8V-48H29V-8M-34 -48H34" fill="none" stroke="#e2a35a" strokeWidth="6" /></g>,
    13: <g><g transform="translate(-42 -8)"><Cactus s={0.38} /></g><g transform="translate(44 -8)"><Cactus s={0.26} /></g></g>,
    14: <g><path d="M-40 -10V-66" stroke="#4b1a35" strokeWidth="6" /><path d="M-62 -86H26L46 -70L26 -54H-62Z" fill="#0f6f72" /><path d="M-62 -90H26L46 -74L26 -58H-62Z" fill="#24a89c" /><text x="-14" y="-67" textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="21" fill="#fff1d0">CAR WASH</text><g fill="#fff" opacity=".85"><circle cx="44" cy="-38" r="9" /><circle cx="56" cy="-50" r="5.500" /><circle cx="-56" cy="-34" r="7" /></g></g>,
    15: <g><path d="M-54 -10V-52Q0 -88 54 -52V-10Z" fill="#5f2170" /><Bulbs d="M-50 -14V-50Q0 -84 50 -50V-14" count={20} size={6} on="#fff0a8" off="#e98b3a" /><path d="M-12 -86V-104L8 -109V-91" fill="none" stroke="#7ff0dc" strokeWidth="4" /><circle cx="-16" cy="-85" r="5" fill="#7ff0dc" /><circle cx="4" cy="-90" r="5" fill="#7ff0dc" /></g>,
    16: <g><path d="M-34 -14C-62 -50 -40 -92 0 -92S62 -50 34 -14" fill="none" stroke="#94202c" strokeWidth="21" /><path d="M-34 -17C-62 -53 -40 -95 0 -95S62 -53 34 -17" fill="none" stroke="#ef5a4a" strokeWidth="18" /><Bulbs d="M-34 -17C-62 -53 -40 -95 0 -95S62 -53 34 -17" count={16} size={8} on="#fff0a8" off="#ffb060" /></g>,
    17: <g>{[[0, -46], [4, -62], [-2, -78]].map(([x, y]) => <g key={y}><ellipse cx={x} cy={y + 5} rx="34" ry="13" fill="#1c0a1c" /><ellipse cx={x} cy={y} rx="34" ry="12" fill="#4b2a48" /><ellipse cx={x} cy={y} rx="16" ry="5.500" fill="#1c0a1c" /></g>)}</g>,
    18: <g transform="translate(0 -60) rotate(-38)"><path d="M-40 -7H18V7H-40Z" fill="#dfe9ea" /><path d="M-40 1H18V7H-40Z" fill="#a9b7bd" /><path d="M46 -10H30V10H46C40 20 20 22 12 8V-8C20 -22 40 -20 46 -10Z" fill="#dfe9ea" /></g>,
    19: <Sign text="CITY LIMITS" fill="#1fa79b" color="#fff1d0" w={122} y={-68} />,
  },
  decor: [
    <Cactus />,
    <g><path d="M-26 0Q-30 -20 -12 -22Q-4 -36 10 -24Q30 -24 26 0Z" fill="#5f8a4c" /><path d="M10 -24Q30 -24 26 0H8Z" fill="#40663f" /></g>,
    <Rock />,
    <g><Palm x={0} y={0} height={70} lean={12} scale={0.34} trunk="#8f3547" leaf="#1f7f66" leafLight="#36a87e" /></g>,
    <g><circle cy="-18" r="19" fill="none" stroke="#f0bf7a" strokeWidth="3" /><path d="M-16 -26C0 -10 10 -30 17 -12M-10 -34C-4 -14 14 -18 10 -4M-18 -14C-6 -26 6 -4 14 -28" fill="none" stroke="#f0bf7a" strokeWidth="3" /></g>,
    <g><Cactus s={0.28} x={-16} /><Cactus s={0.18} x={18} /></g>,
  ],
  Piece: () => (
    <g transform="scale(.33) translate(-184 -110)">
      <Convertible />
      <path d="M176 28C168 6 182 -14 198 -12C216 -10 220 10 212 28L222 48H164Z" fill="#1fa79b" /><circle cx="198" cy="-22" r="19" fill="#c98058" /><path d="M176 -24C176 -46 218 -50 220 -24L236 -20H180Z" fill="#ffc34d" />
      <path d="M178 -2C150 -10 140 2 116 -4C132 8 150 12 180 10Z" fill="#fff1d0" />
    </g>
  ),
};
