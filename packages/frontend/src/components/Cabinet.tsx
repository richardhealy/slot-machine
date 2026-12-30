import type { Layout } from '../game/layout';
import type { Theme } from '../themes';
import { Bulbs } from '../themes/scenery';

// The painted metal of the machine. It is drawn on a 478 x 800 grid for three reels, and one grid
// unit equals one --u in SlotMachine.css, so the controls laid over it line up at any size.

/** The machine, `extra` units wider than three reels need, with everything from the reels to the deck `shift` units lower. */
export const Cabinet = ({ theme, layout, excited }: { theme: Theme; layout: Layout; excited: boolean }) => {
  const { extra: e, shift, window } = layout;
  const middle = 210 + e / 2;
  const body = `M24 772V214C24 128 88 96 ${middle} 96S${396 + e} 128 ${396 + e} 214V772Z`;
  const signBoard = `M28 74C22 44 56 40 116 35L${334 + e} 16C${388 + e} 11 ${408 + e} 26 ${402 + e} 64L${396 + e} 96C${392 + e} 124 ${366 + e} 126 ${324 + e} 129L92 144C48 147 36 134 33 108Z`;
  const ring = `M65 180H${355 + e}A17 17 0 0 1 ${372 + e} 197V461A17 17 0 0 1 ${355 + e} 478H65A17 17 0 0 1 48 461V197A17 17 0 0 1 65 180Z`;
  // Bulbs chase in pairs, so their number has to be even
  const bulbs = 54 + 2 * Math.round(e / 21);

  return (
    <svg className={excited ? 'cabinet excited' : 'cabinet'} viewBox={`0 0 ${478 + e} 800`} aria-hidden="true">
      <defs>
        <linearGradient id="g-enamel"><stop offset="0" stopColor="var(--enamel-dark)" /><stop offset=".07" stopColor="var(--enamel)" /><stop offset=".8" stopColor="var(--enamel)" /><stop offset="1" stopColor="var(--enamel-dark)" /></linearGradient>
        <linearGradient id="g-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fdfefe" /><stop offset=".3" stopColor="#c4d0d4" /><stop offset=".5" stopColor="#6f8088" /><stop offset=".56" stopColor="#dfe8ea" /><stop offset="1" stopColor="#8b9ba2" /></linearGradient>
        <linearGradient id="g-post"><stop offset="0" stopColor="#8b9ba2" /><stop offset=".3" stopColor="#fdfefe" /><stop offset=".62" stopColor="#a9b8be" /><stop offset="1" stopColor="#5d6d75" /></linearGradient>
        <clipPath id="c-body"><path d={body} /></clipPath>
      </defs>

      {/* Lever housing */}
      <g transform={`translate(${e} ${shift})`}>
        <path d="M388 366H430C452 366 462 384 462 410S452 454 430 454H388Z" fill="var(--enamel-deep)" />
        <path d="M388 366H424C444 366 454 384 454 407S444 446 424 446H388Z" fill="url(#g-enamel)" />
        <circle cx="438" cy="410" r="22" fill="#4b5a61" /><circle cx="437" cy="408" r="20" fill="url(#g-chrome)" /><rect x="430" y="378" width="16" height="64" rx="8" fill="#2a3338" />
      </g>

      {/* Feet and body */}
      {[0, 264 + e].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}><path d="M44 768H112L106 796H52Z" fill="#4b5a61" /><path d="M44 768H112L111 776H46Z" fill="#c4d0d4" /></g>
      ))}
      <path d={body} fill="url(#g-enamel)" />
      <g clipPath="url(#c-body)">
        <path d={`M${396 + e} 96V780H${366 + e}V230C${366 + e} 150 ${320 + e} 118 ${240 + e} 108C${300 + e} 80 ${396 + e} 96 ${396 + e} 96Z`} fill="var(--enamel-dark)" />
        <path d="M52 236C52 176 78 150 118 137" fill="none" stroke="var(--enamel-light)" strokeWidth="11" strokeLinecap="round" />
        <path d="M52 262V268" stroke="var(--enamel-light)" strokeWidth="11" strokeLinecap="round" />
        <path d={`M0 ${656 + shift}H${420 + e}V${672 + shift}H0Z`} fill="var(--enamel-deep)" opacity=".6" />
      </g>
      <path d={body} fill="none" stroke="var(--enamel-deep)" strokeWidth="3" />
      {/* Chrome side posts */}
      {[17, 389 + e].map((x) => <rect key={x} x={x} y="236" width="14" height="536" rx="7" fill="url(#g-post)" />)}

      <g transform={`translate(0 ${shift})`}>
        {/* Message window */}
        <rect x="66" y="128" width={window - 12} height="46" fill="#1b1418" />

        {/* Ring of bulbs around the reels */}
        <rect x="34" y="172" width={352 + e} height="326" rx="30" fill="var(--enamel-deep)" />
        <rect x="34" y="168" width={352 + e} height="324" rx="30" fill="url(#g-chrome)" />
        <rect x="39" y="173" width={342 + e} height="314" rx="26" fill="var(--ring-dark)" />
        <rect x="39" y="173" width={342 + e} height="312" rx="26" fill="var(--ring)" />
        <Bulbs d={ring} count={bulbs} size={10.5} on="var(--bulb)" off="var(--bulb-off)" />
        <rect x="56" y="187" width={window + 8} height="284" rx="13" fill="#1b1418" />

        {/* Control deck */}
        <path d={`M16 652H${404 + e}L${396 + e} 668H24Z`} fill="var(--enamel-deep)" opacity=".8" />
        <path d={`M18 560H${402 + e}L${420 + e} 584H0Z`} fill="var(--panel)" /><path d={`M0 584H${420 + e}V646C${420 + e} 652 ${416 + e} 656 ${410 + e} 656H10C4 656 0 652 0 646Z`} fill="var(--panel-shade)" />
        <path d={`M0 584H${420 + e}V640C${420 + e} 646 ${416 + e} 650 ${410 + e} 650H10C4 650 0 646 0 640Z`} fill="var(--panel)" />
        <rect y="582" width={420 + e} height="5" fill="url(#g-chrome)" />
      </g>

      {/* Posts that hold the sign */}
      <path d={`M70 128V164M${350 + e} 118V164`} stroke="#5d6d75" strokeWidth="9" />

      {/* Jackpot plate, or the pay table when there are no jackpots */}
      {shift > 0 ? (
        <>
          <rect x="30" y="149" width={360 + e} height="52" rx="13" fill="var(--enamel-deep)" /><rect x="30" y="145" width={360 + e} height="52" rx="13" fill="url(#g-chrome)" />
          <rect x="34" y="149" width={352 + e} height="44" rx="10" fill="#1b1418" />
        </>
      ) : (
        <><rect x="38" y="676" width={344 + e} height="62" rx="12" fill="var(--enamel-deep)" /><rect x="38" y="674" width={344 + e} height="60" rx="12" fill="var(--panel)" /></>
      )}

      {/* Coin tray */}
      <g transform={`translate(${e / 2} 0)`}>
        <path d="M98 744H322C330 744 332 750 328 755L322 766H98L92 755C88 750 90 744 98 744Z" fill="#1b1418" />
        <path d="M84 758H336C344 758 344 774 334 774H86C76 774 76 758 84 758Z" fill="url(#g-chrome)" />
      </g>

      {/* Sign */}
      <g transform="translate(0 -6)">
        <path d={signBoard} fill="var(--enamel-deep)" transform="translate(5 9)" /><path d={signBoard} fill="var(--sign-shade)" transform="translate(2 4)" /><path d={signBoard} fill="var(--sign)" />
        <path d={signBoard} fill="none" stroke="var(--sign-text)" strokeWidth="4" transform={`translate(${middle + 5} 80) scale(${1 - 16 / (374 + e)} .895) translate(${-middle - 5} -80)`} />
        <g transform={`rotate(${-5 + e / 100} ${middle + 4} 90)`} textAnchor="middle" fontFamily="Yellowtail, 'Brush Script MT', cursive" fontSize={theme.signSize * (e > 60 ? 1.08 : 1)}>
          <text x={middle - 1} y="112" fill="var(--sign-text-shadow)">{theme.name}</text><text x={middle - 5} y="108" fill="var(--sign-text)">{theme.name}</text>
        </g>
        <g className="star" style={{ transformOrigin: `${378 + e}px 32px` }}><g transform={`translate(${378 + e} 32)`}>
          {[0, 45, 90, 135].map((a, i) => <path key={a} transform={`rotate(${a})`} d={i % 2 ? 'M-24 0L0 -5L24 0L0 5Z' : 'M-40 0L0 -7L40 0L0 7Z'} fill="var(--star)" />)}
          <circle r="9" fill="var(--sign)" />
        </g></g>
      </g>
    </svg>
  );
};
