import { Halo, House, Palm, Ridge, Sail } from '../scenery';
import type { GroundProps, ThemeBoard } from '../types';

/** Small waves, scattered so no two rows line up. */
const Waves = ({ w, h, horizon }: { w: number; h: number; horizon: number }) => (
  <g fill="none" stroke="#c9f4ee" strokeWidth="4" strokeLinecap="round" opacity=".55">
    {Array.from({ length: 34 }, (_, i) => {
      const x = (i * 397 + 40) % w;
      const y = horizon + 34 + ((i * 211) % Math.max(1, h - horizon - 60));
      return <path key={i} d={`M${x} ${y}q9 -9 18 0t18 0`} />;
    })}
  </g>
);

const Ground = ({ w, h, horizon, goal }: GroundProps) => (
  <g>
    <rect width={w} height={h} fill="#8fd8ea" />
    <Halo x={goal.x} y={goal.y - 40} rings={[[520, '#a5e0e6'], [390, '#c3e9dd'], [280, '#e2efcb'], [185, '#fbeeb0'], [104, '#fff7d6']]} />
    {[[w * 0.12, 74, 1], [w * 0.4, 118, 0.8], [w * 0.55, 60, 0.6]].map(([x, y, s]) => (
      <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M-70 20C-84 0 -56 -16 -40 -8C-34 -34 8 -36 16 -12C40 -24 66 -8 58 8C78 8 76 24 62 24H-60Z" fill="#fff" opacity=".9" />
    ))}
    <path d={`M${w * 0.2} ${horizon + 8}Q${w * 0.27} ${horizon - 58} ${w * 0.35} ${horizon - 26}T${w * 0.5} ${horizon + 8}Z`} fill="#6bbdc4" />
    <rect y={horizon} width={w} height={h} fill="#36b3c4" />
    <Ridge w={w} h={h} y={horizon + (h - horizon) * 0.34} wave={13} shift={40} fill="#2399b6" />
    <Ridge w={w} h={h} y={horizon + (h - horizon) * 0.68} wave={17} shift={90} fill="#1f7fae" />
    <Waves w={w} h={h} horizon={horizon} />
  </g>
);

const Destination = () => (
  <g>
    <path d="M-205 34C-190 6 -150 -6 -110 -12C-90 -60 -56 -92 -20 -84C8 -78 14 -50 34 -34C70 -24 130 -10 150 34Z" fill="#3b9b62" />
    <path d="M-20 -84C8 -78 14 -50 34 -34C70 -24 130 -10 150 34H40C44 0 2 -30 -20 -84Z" fill="#26794f" />
    <path d="M-214 40C-180 8 -90 6 0 4S140 8 166 40Z" fill="#ffe2a0" /><path d="M-222 44C-180 30 130 28 174 44Z" fill="#fff8ea" opacity=".85" />
    <Palm x={-138} y={18} height={104} lean={-26} scale={0.62} trunk="#a86f43" leaf="#1f8a5b" leafLight="#4fbf74" />
    <Palm x={86} y={16} height={128} lean={26} scale={0.7} trunk="#a86f43" leaf="#1f8a5b" leafLight="#4fbf74" />
    <g transform="translate(-92 14) scale(.92)">
      <path d="M-34 -4V-32H34V-4Z" fill="#8c4a2b" /><path d="M-34 -32C-34 -56 34 -56 34 -32Z" transform="translate(0 -12) rotate(-14)" fill="#b8683a" />
      <path d="M-30 -32C-22 -46 -12 -36 -4 -44C6 -50 12 -36 30 -32Z" fill="#ffc62e" /><path d="M-34 -22H34M-20 -32V-4M20 -32V-4" stroke="#ffc62e" strokeWidth="4" />
    </g>
  </g>
);

/** An islet to stand things on. */
const Islet = ({ w = 58 }: { w?: number }) => <><ellipse cy="-6" rx={w + 9} ry="15" fill="#c9f4ee" opacity=".7" /><path d={`M${-w} -6C${-w + 8} -26 ${w - 8} -26 ${w} -6C${w - 14} 4 ${14 - w} 4 ${-w} -6Z`} fill="#ffe2a0" /></>;

const Dolphin = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 14C-30 -16 6 -30 28 -10C36 -8 42 -4 46 2C36 2 30 4 24 4C6 -4 -16 0 -24 16L-40 26C-42 18 -40 16 -34 14Z" fill="#3f6fae" /><path d="M24 4C6 -4 -16 0 -24 16C-10 6 8 4 24 10Z" fill="#d8ecf4" /><path d="M-4 -22L2 -36L12 -20Z" fill="#2f5790" /><circle cx="27" cy="-4" r="2.200" fill="#14306f" />
  </g>
);

export const rivieraBoard: ThemeBoard = {
  title: 'Voyage to Treasure Island',
  goal: 'Reach Treasure Island before the wind drops.',
  fuel: {
    one: 'gust', many: 'gusts',
    Icon: () => <path d="M2 9H14C18 9 18 4 14.500 4C12.500 4 12 5.500 12.500 6.500M2 13H19C23 13 22 19 18.500 18.500C17 18.300 16.500 17 17 16M2 17H11C14 17 14 21 11.500 21" fill="none" stroke="#1f55c4" strokeWidth="2.400" strokeLinecap="round" />,
  },
  places: [
    { name: 'Cala Bella harbor', line: 'The sails are up and the wind is fair.' },
    { name: 'Fish market', line: 'You sell the morning’s catch.' },
    { name: 'Lemon terrace', line: 'A farmer pays you to take a crate along.' },
    { name: 'Breeze off the hills', line: 'Fresh wind fills the sails.' },
    { name: 'Beach bar', line: 'You win at cards in the shade.' },
    { name: 'Dolphins!', line: 'They want a race, and you fly past the next cove.' },
    { name: 'Quiet cove', line: 'Coins in clear water, just deep enough to reach.' },
    { name: 'Midsummer festival', line: 'The whole village is dancing on the quay, and they saved you a place.' },
    { name: 'Lighthouse', line: 'The keeper pays you for bringing the post.' },
    { name: 'Whirlpool', line: 'Round and round it goes, and spits you out near the quiet cove.' },
    { name: 'The old captain', line: 'You learn a trick that catches more wind.' },
    { name: 'Pearl divers', line: 'One of the oysters was yours.' },
    { name: 'Sunken galleon', line: 'The wreck is full of coins. Hold your breath.' },
    { name: 'Turtle Bay', line: 'An old turtle has been guarding a purse for you.' },
    { name: 'Regatta', line: 'You cross the line by the length of a nose.' },
    { name: 'Message in a bottle', line: 'Half a treasure map, and some money for the journey.' },
    { name: 'Mermaid rock', line: 'She sings, and brings you something from the deep.' },
    { name: 'Sea monster', line: 'It only wants to play. You are pushed all the way back to Turtle Bay.' },
    { name: 'Trade wind', line: 'Warm, steady and going your way.' },
    { name: 'Coral reef', line: 'A small chest, to keep you going until the big one.' },
  ],
  arrived: { name: 'Treasure Island!', line: 'X marks the spot, and the chest is open.' },
  stranded: { name: 'The wind drops', line: 'You drop anchor, go for a swim and count what you have. Not a bad day.' },
  trail: { edge: '#1a6c9c', road: '#2a93b8', line: '#e9fbf6', dash: '3 17', done: '#ffd84a' },
  Ground,
  Destination,
  landmarks: {
    0: <g><Islet w={74} /><g transform="translate(-66 -84) scale(.62)"><House box={[0, 0, 62, 116]} i={0} /><House box={[56, 26, 64, 92]} i={1} /></g><g transform="translate(6 -72) scale(.62)"><House box={[0, 0, 74, 98]} i={4} /></g></g>,
    1: <g><path d="M-44 -10V-58M44 -10V-58" stroke="#8c5a3c" strokeWidth="6" /><path d="M-56 -56L-46 -84H46L56 -56Z" fill="#fff8ea" /><path d="M-56 -56L-46 -84H-28L-34 -56ZM-12 -56L-9 -84H9L12 -56ZM34 -56L28 -84H46L56 -56Z" fill="#ef4b3a" /></g>,
    2: <g><Islet /><path d="M-6 -16H6V-44H-6Z" fill="#a86f43" /><path d="M-46 -52C-50 -78 -20 -98 4 -92C30 -100 52 -74 44 -54C36 -36 -38 -34 -46 -52Z" fill="#2f8f4f" /><path d="M4 -92C30 -100 52 -74 44 -54C40 -44 20 -40 6 -40C28 -56 24 -78 4 -92Z" fill="#1f6f43" />{[[-28, -60], [-8, -76], [14, -58], [30, -72], [-10, -50]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="6" ry="7.500" fill="#ffd62e" />)}</g>,
    3: <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"><path d="M-54 -64H14C34 -64 32 -90 14 -88C6 -87 4 -80 8 -75M-40 -50H42C58 -50 58 -70 46 -70" /></g>,
    4: <g><Islet w={62} /><path d="M-3 -14H3V-70H-3Z" fill="#fff8ea" /><path d="M-52 -54C-46 -84 -20 -94 0 -94S46 -84 52 -54Z" fill="#fff8ea" /><path d="M-52 -54C-46 -84 -20 -94 0 -94C-16 -84 -26 -70 -28 -54ZM-10 -54C-8 -70 -4 -84 0 -94C4 -84 8 -70 10 -54ZM28 -54C26 -70 16 -84 0 -94C20 -94 46 -84 52 -54Z" fill="#ef4b3a" /></g>,
    5: <g><Dolphin x={-32} y={-52} s={0.9} /><Dolphin x={34} y={-70} s={0.9} /></g>,
    6: <g><Islet w={60} /><path d="M-58 -10C-64 -44 -44 -66 -28 -56C-20 -48 -24 -30 -18 -12ZM58 -10C64 -40 48 -58 32 -50C22 -42 26 -28 20 -12Z" fill="#8d7f8f" /><path d="M-40 -58C-24 -62 -22 -40 -18 -12H-30C-28 -34 -30 -48 -40 -58ZM44 -52C60 -48 62 -28 58 -10H44C48 -26 48 -40 44 -52Z" fill="#6a5f77" /></g>,
    7: <g><path d="M-58 -8V-90M58 -8V-90" stroke="#8c5a3c" strokeWidth="5" /><path d="M-58 -88Q0 -58 58 -88" fill="none" stroke="#14306f" strokeWidth="2.500" />{['#ef4b3a', '#ffd84a', '#7a4fc4', '#2f9f6c', '#ef4b3a'].map((fill, i) => { const x = (i - 2) * 21; const y = -73 - (x * x) / 260; return <g key={i}><ellipse cx={x} cy={y + 11} rx="8.500" ry="11" fill={fill} /><ellipse cx={x - 2.500} cy={y + 9} rx="3" ry="6" fill="#fff" opacity=".4" /></g>; })}</g>,
    8: <g><Islet w={50} /><path d="M-15 -14L-10 -74H10L15 -14Z" fill="#fff8ea" /><path d="M-13.700 -30L-12.300 -46H12.300L13.700 -30ZM-11 -60L-10 -74H10L11 -60Z" fill="#ef4b3a" /><path d="M-9 -74V-88H9V-74Z" fill="#ffd84a" /><path d="M-13 -87L0 -101L13 -87Z" fill="#14306f" /><path d="M12 -86L70 -100V-66ZM-12 -86L-70 -100V-66Z" fill="#fff3b0" opacity=".6" /></g>,
    9: <g fill="none" strokeLinecap="round"><ellipse rx="66" ry="60" fill="#1a6c9c" /><path d="M-60 6C-58 -44 -20 -62 14 -58C44 -54 62 -30 60 2M-44 -34C-24 -62 34 -60 48 -22" stroke="#c9f4ee" strokeWidth="6" /></g>,
    10: <g><path d="M-34 -10C-38 -40 -20 -50 0 -50S38 -40 34 -10Z" fill="#1f3f8f" /><circle cy="-60" r="19" fill="#e8b48c" /><path d="M-19 -60C-20 -34 20 -34 19 -60C12 -52 -12 -52 -19 -60Z" fill="#fff8ea" /><path d="M-24 -72C-22 -92 22 -92 24 -72L19 -67H-19Z" fill="#fff8ea" /><path d="M-20 -72H20L25 -64H-25Z" fill="#14306f" /><circle cx="-7" cy="-61" r="2.300" fill="#14306f" /><circle cx="7" cy="-61" r="2.300" fill="#14306f" /></g>,
    11: <g><path d="M-58 -28C-50 -8 50 -8 58 -28C40 -38 -40 -38 -58 -28Z" fill="#c9a0c4" /><path d="M-58 -30C-62 -66 -28 -88 0 -84C32 -88 62 -66 58 -30C46 -40 -46 -40 -58 -30Z" fill="#e6c4dc" /><path d="M0 -84V-38M-26 -80L-20 -37M26 -80L20 -37M-48 -62L-40 -34M48 -62L40 -34" stroke="#b98ab8" strokeWidth="4" /></g>,
    12: <g><path d="M-62 -10C-58 -40 -40 -44 -20 -42L54 -56C62 -34 52 -16 40 -8Z" fill="#6b4030" /><path d="M-62 -10C-58 -24 -40 -26 -20 -25L58 -38C58 -22 50 -14 40 -8Z" fill="#4c2c28" /><path d="M-22 -42L-30 -96M18 -48L14 -88" stroke="#8c5a3c" strokeWidth="5" /><path d="M-29 -92C-6 -90 4 -78 8 -62L-24 -56Z" fill="#fff8ea" opacity=".9" /><path d="M-40 -96H-18" stroke="#8c5a3c" strokeWidth="4" /></g>,
    13: <g><Islet w={56} /><path d="M-34 -30C-30 -62 24 -62 30 -30Z" fill="#3b8f5c" /><path d="M-18 -34L-8 -50H8L16 -34ZM-8 -50L-12 -54M8 -50L12 -54" fill="#66bf7c" /><path d="M28 -36C40 -54 56 -48 54 -38C52 -30 40 -28 28 -28Z" fill="#8fd08a" /><circle cx="47" cy="-42" r="2.200" fill="#14306f" /></g>,
    14: <g>{[[-40, '#ef4b3a'], [38, '#ffd84a']].map(([x, fill]) => <g key={x} transform={`translate(${x} -22)`}><path d="M0 0V-70" stroke="#8c5a3c" strokeWidth="4" /><path d="M2 -70L34 -8H2Z" fill={fill as string} /><path d="M-2 -60L-18 -8H-2Z" fill="#fff8ea" /><path d="M-22 -4H36L28 10H-14Z" fill="#fff8ea" /></g>)}</g>,
    15: <g transform="translate(0 -58) rotate(-24)"><path d="M-44 -14H16C26 -14 28 -7 40 -7V7C28 7 26 14 16 14H-44C-50 14 -50 -14 -44 -14Z" fill="#bff0dc" opacity=".9" /><path d="M40 -8H50V8H40Z" fill="#a86f43" /><path d="M-32 -8H10V8H-32Z" fill="#fff0c4" /><path d="M-24 0H2" stroke="#ef4b3a" strokeWidth="3" strokeDasharray="5 4" /></g>,
    16: <g><path d="M-60 -6C-52 -34 -28 -40 -6 -38C18 -46 52 -34 60 -6Z" fill="#8d7f8f" /><path d="M8 -40C34 -40 54 -28 60 -6H20Z" fill="#6a5f77" /><path d="M-6 -40C-4 -62 8 -66 8 -78C4 -86 -10 -84 -12 -74C-24 -66 -24 -48 -18 -40Z" fill="#c4483a" /><circle cx="0" cy="-76" r="9" fill="#f2bf94" /><path d="M-8 -66C2 -70 14 -60 12 -44H-8Z" fill="#f2bf94" /><path d="M-10 -48C10 -56 24 -44 40 -48C46 -52 50 -62 60 -60C56 -52 58 -46 62 -40C52 -36 48 -40 42 -38C24 -30 0 -30 -10 -36Z" fill="#2fae8f" /></g>,
    17: <g><path d="M-62 -20C-62 -66 -26 -66 -26 -20Z" fill="#5a4fae" /><path d="M-52 -26C-52 -52 -36 -52 -36 -26" fill="#2399b6" /><path d="M14 -10C6 -50 10 -92 38 -94C60 -94 66 -78 58 -72C50 -68 42 -74 38 -64C34 -48 40 -30 38 -10Z" fill="#7566cc" /><circle cx="46" cy="-83" r="4.500" fill="#fff" /><circle cx="47.500" cy="-83" r="2.200" fill="#14306f" /></g>,
    18: <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"><path d="M-54 -52H26C46 -52 44 -78 26 -76M-36 -66H4C22 -66 20 -90 4 -88" /></g>,
    19: <g><path d="M-52 -8C-58 -30 -46 -34 -48 -54C-38 -48 -36 -40 -34 -30C-28 -44 -18 -44 -20 -62C-6 -50 -12 -28 -16 -8Z" fill="#ff7f6b" /><path d="M20 -8C18 -26 26 -34 22 -52C34 -48 34 -36 36 -28C40 -40 50 -40 52 -54C62 -38 54 -22 52 -8Z" fill="#ff9ad0" /></g>,
  },
  decor: [
    <g transform="translate(0 -8) scale(.34)"><Sail x={0} y={0} s={1} a="#ef4b3a" b="#c22f35" /></g>,
    <g><ellipse cy="-2" rx="40" ry="10" fill="#c9f4ee" opacity=".7" /><path d="M-32 -2C-26 -16 26 -16 32 -2C22 4 -22 4 -32 -2Z" fill="#ffe2a0" /><Palm x={0} y={-8} height={54} lean={10} scale={0.3} trunk="#a86f43" leaf="#1f8a5b" leafLight="#4fbf74" /></g>,
    <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"><path d="M-26 -26Q-16 -38 -6 -26Q4 -38 14 -26M8 -48Q16 -56 24 -48Q32 -56 40 -48" /></g>,
    <g><path d="M-22 -6C-16 -22 10 -24 20 -10L32 -20V4L20 -4C8 8 -14 6 -22 -6Z" fill="#ff9a50" /><circle cx="-10" cy="-9" r="2.500" fill="#14306f" /><path d="M2 -18V2" stroke="#fff8ea" strokeWidth="4" /></g>,
    <g><path d="M-30 0C-30 -20 -12 -26 0 -20C10 -30 30 -18 30 0Z" fill="#8d7f8f" /><path d="M8 -23C24 -24 30 -10 30 0H14Z" fill="#6a5f77" /><path d="M-40 4q10 -8 20 0t20 0t20 0t20 0" fill="none" stroke="#e9fbf6" strokeWidth="4" strokeLinecap="round" /></g>,
    <g transform="translate(0 -8) scale(.28)"><Sail x={0} y={0} s={1} a="#ffd84a" b="#f0a52e" /></g>,
  ],
  Piece: () => <g transform="translate(0 -24) scale(.66)"><Sail x={0} y={0} s={1} a="#1f55c4" b="#ffd84a" /><path d="M0 -150V-172L30 -162Z" fill="#ef4b3a" /></g>,
};
