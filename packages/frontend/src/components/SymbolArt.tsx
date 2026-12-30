import type { SymbolId } from '../game/config';

/** Draws one reel symbol. The artwork lives in <SymbolSprite>, which is rendered once. */
export const SymbolArt = ({ id }: { id: SymbolId }) => (
  <svg className="symbol" viewBox="0 0 100 100" aria-hidden="true">
    <use href={`#sym-${id}`} />
  </svg>
);

const grapeRows: [number, number][] = [
  [30, 40], [50, 38], [70, 40],
  [39, 55], [60, 55],
  [31, 53], [69, 54],
  [50, 53], [41, 69], [59, 69], [50, 83],
];

const orangeSegments = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * All six symbols on a 100 x 100 grid, lit from the upper left.
 * To swap in your own art, keep the ids and replace what is inside each <symbol>.
 */
export const SymbolSprite = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <clipPath id="c-cherry-a"><circle cx="31" cy="68" r="21" /></clipPath>
      <clipPath id="c-cherry-b"><circle cx="69" cy="73" r="21" /></clipPath>
      <clipPath id="c-orange"><circle cx="43" cy="50" r="33" /></clipPath>
      <clipPath id="c-lemon"><path id="p-lemon" d="M10 66C6 61 8 56 13 54C16 34 34 19 56 21C66 21 74 17 81 13C88 9 95 15 91 23C88 30 87 36 87 45C86 68 66 85 44 83C34 82 28 78 22 73C17 72 13 70 10 66Z" /></clipPath>
      <clipPath id="c-bell"><path d="M50 13C67 13 75 27 76 43C77 60 81 67 89 74V80H11V74C19 67 23 60 24 43C25 27 33 13 50 13Z" /></clipPath>

      <symbol id="sym-cherry" viewBox="0 0 100 100">
        <path d="M31 50C33 34 42 20 60 11M68 55C68 38 66 24 60 11" fill="none" stroke="#55702a" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M59 12C70 1 88 4 96 17C83 26 67 24 59 12Z" fill="#6fa23a" />
        <path d="M59 12C70 13 84 14 96 17C83 26 67 24 59 12Z" fill="#4c7f2c" />
        <g clipPath="url(#c-cherry-a)">
          <circle cx="31" cy="68" r="21" fill="#9c1230" /><circle cx="26" cy="63" r="20" fill="#d9202f" />
          <path d="M16 66C16 58 21 53 28 52" fill="none" stroke="#ff9c8c" strokeWidth="5" strokeLinecap="round" />
        </g>
        <g clipPath="url(#c-cherry-b)">
          <circle cx="69" cy="73" r="21" fill="#9c1230" /><circle cx="64" cy="68" r="20" fill="#e52a35" />
          <path d="M54 71C54 63 59 58 66 57" fill="none" stroke="#ff9c8c" strokeWidth="5" strokeLinecap="round" />
        </g>
      </symbol>

      <symbol id="sym-lemon" viewBox="0 0 100 100">
        <g clipPath="url(#c-lemon)">
          <rect width="100" height="100" fill="#e79a0c" />
          <path d="M-4 60C-6 20 40 0 100 6C92 40 74 68 38 74C20 77 6 74 -4 60Z" fill="#ffd21c" />
          <path d="M24 50C28 38 38 31 52 30" fill="none" stroke="#fff3a6" strokeWidth="6.5" strokeLinecap="round" />
          <g fill="#e9a91a"><circle cx="58" cy="46" r="1.8" /><circle cx="46" cy="55" r="1.8" /><circle cx="66" cy="35" r="1.8" /><circle cx="33" cy="62" r="1.8" /><circle cx="60" cy="58" r="1.8" /></g>
        </g>
        <path d="M84 17C70 8 54 4 41 11C52 21 70 25 84 17Z" fill="#6fa23a" />
        <path d="M84 17C70 14 54 11 41 11C52 21 70 25 84 17Z" fill="#4c7f2c" />
      </symbol>

      <symbol id="sym-orange" viewBox="0 0 100 100">
        <g clipPath="url(#c-orange)">
          <circle cx="43" cy="50" r="33" fill="#cf5209" /><circle cx="36" cy="43" r="32" fill="#f7831a" />
          <path d="M18 48C18 36 26 28 37 26" fill="none" stroke="#ffc583" strokeWidth="6" strokeLinecap="round" />
        </g>
        <path d="M43 19C46 8 60 3 72 9C68 21 54 26 43 19Z" fill="#6fa23a" />
        <path d="M43 19C52 16 62 12 72 9C68 21 54 26 43 19Z" fill="#4c7f2c" />
        <circle cx="68" cy="66" r="27" fill="#e2690f" />
        <circle cx="68" cy="66" r="23.5" fill="#fff0d2" />
        {orangeSegments.map((a) => (
          <path key={a} d="M68 63C65 56 61 50 62 47.5C65 45 71 45 74 47.5C75 50 71 56 68 63Z" fill={a > 45 && a < 225 ? '#f08213' : '#ff9f35'} transform={`rotate(${a} 68 66)`} />
        ))}
      </symbol>

      <symbol id="sym-grapes" viewBox="0 0 100 100">
        <path d="M50 30C50 20 54 12 62 6" fill="none" stroke="#6d4a24" strokeWidth="5.5" strokeLinecap="round" />
        {grapeRows.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="12.4" fill="#3f1a5c" />
            <circle cx={x - 1.4} cy={y - 1.4} r="10.4" fill={x < 52 ? '#7f3fa6' : '#69308f'} />
            <circle cx={x - 4.5} cy={y - 4.5} r="2.9" fill="#d9b3ec" />
          </g>
        ))}
        <path d="M49 29C42 31 34 31 28 26C23 27 17 25 13 20C19 18 21 14 26 12C31 8 38 9 42 13C47 16 50 22 49 29Z" fill="#6fa23a" />
        <path d="M49 29C42 31 34 31 28 26C23 27 17 25 13 20C26 20 39 23 49 29Z" fill="#4c7f2c" />
      </symbol>

      <symbol id="sym-bell" viewBox="0 0 100 100">
        <circle cx="50" cy="83" r="10" fill="#8f4b0c" /><circle cx="47.5" cy="81" r="7" fill="#c97a16" />
        <circle cx="50" cy="12" r="7" fill="none" stroke="#c97a16" strokeWidth="5" />
        <g clipPath="url(#c-bell)">
          <rect width="100" height="100" fill="#cf8412" />
          <path d="M0 0H56C64 24 58 54 68 84H0Z" fill="#f8b920" />
          <path d="M0 0H40C36 30 38 54 24 84H0Z" fill="#ffd451" />
          <path d="M37 27C34 34 34 42 32.500 52" fill="none" stroke="#fff6c9" strokeWidth="6" strokeLinecap="round" />
          <rect y="69" width="100" height="5" fill="#b06a0c" opacity=".75" />
        </g>
      </symbol>

      <symbol id="sym-diamond" viewBox="0 0 100 100">
        <path d="M26 17H74L95 41L50 92L5 41Z" fill="#1b9fc4" />
        <path d="M26 17L30 41H5Z" fill="#8fe6f2" /><path d="M26 17H50L30 41Z" fill="#c9f6fa" />
        <path d="M50 17L70 41H30Z" fill="#6bd6ea" /><path d="M50 17H74L70 41Z" fill="#43bedb" />
        <path d="M74 17L95 41H70Z" fill="#1584ad" />
        <path d="M5 41H30L50 92Z" fill="#5fd0e6" /><path d="M30 41H70L50 92Z" fill="#2fb0d2" />
        <path d="M70 41H95L50 92Z" fill="#0f6a94" />
        <path d="M37 46H50L48 70Z" fill="#a9edf6" />
        <path d="M85 2L88 11L97 14L88 17L85 26L82 17L73 14L82 11Z" fill="#fff" stroke="#8fe6f2" strokeWidth="1" />
      </symbol>
    </defs>
  </svg>
);
