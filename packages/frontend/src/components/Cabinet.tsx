import type { Theme } from '../themes';
import { Bulbs } from '../themes/scenery';

// The painted metal of the machine, on a 478 x 800 grid. One grid unit equals one --u in
// SlotMachine.css, so the controls laid over this drawing line up with it at any size.

const body = 'M24 772V214C24 128 88 96 210 96S396 128 396 214V772Z';
const signBoard = 'M28 74C22 44 56 40 116 35L334 16C388 11 408 26 402 64L396 96C392 124 366 126 324 129L92 144C48 147 36 134 33 108Z';

export const Cabinet = ({ theme, excited }: { theme: Theme; excited: boolean }) => (
  <svg className={excited ? 'cabinet excited' : 'cabinet'} viewBox="0 0 478 800" aria-hidden="true">
    <defs>
      <linearGradient id="g-enamel"><stop offset="0" stopColor="var(--enamel-dark)" /><stop offset=".07" stopColor="var(--enamel)" /><stop offset=".8" stopColor="var(--enamel)" /><stop offset="1" stopColor="var(--enamel-dark)" /></linearGradient>
      <linearGradient id="g-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fdfefe" /><stop offset=".3" stopColor="#c4d0d4" /><stop offset=".5" stopColor="#6f8088" /><stop offset=".56" stopColor="#dfe8ea" /><stop offset="1" stopColor="#8b9ba2" /></linearGradient>
      <linearGradient id="g-post"><stop offset="0" stopColor="#8b9ba2" /><stop offset=".3" stopColor="#fdfefe" /><stop offset=".62" stopColor="#a9b8be" /><stop offset="1" stopColor="#5d6d75" /></linearGradient>
      <clipPath id="c-body"><path d={body} /></clipPath>
    </defs>

    {/* Lever housing */}
    <path d="M388 366H430C452 366 462 384 462 410S452 454 430 454H388Z" fill="var(--enamel-deep)" />
    <path d="M388 366H424C444 366 454 384 454 407S444 446 424 446H388Z" fill="url(#g-enamel)" />
    <circle cx="438" cy="410" r="22" fill="#4b5a61" /><circle cx="437" cy="408" r="20" fill="url(#g-chrome)" /><rect x="430" y="378" width="16" height="64" rx="8" fill="#2a3338" />

    {/* Feet and body */}
    <path d="M44 768H112L106 796H52ZM308 768H376L368 796H314Z" fill="#4b5a61" /><path d="M44 768H112L111 776H46ZM308 768H376L374 776H309Z" fill="#c4d0d4" />
    <path d={body} fill="url(#g-enamel)" />
    <g clipPath="url(#c-body)">
      <path d="M396 96V780H366V230C366 150 320 118 240 108C300 80 396 96 396 96Z" fill="var(--enamel-dark)" />
      <path d="M52 236C52 176 78 150 118 137" fill="none" stroke="var(--enamel-light)" strokeWidth="11" strokeLinecap="round" />
      <path d="M52 262V268" stroke="var(--enamel-light)" strokeWidth="11" strokeLinecap="round" />
      <path d="M0 656H420V672H0Z" fill="var(--enamel-deep)" opacity=".6" />
    </g>
    <path d={body} fill="none" stroke="var(--enamel-deep)" strokeWidth="3" />
    {/* Chrome side posts */}
    {[17, 389].map((x) => <rect key={x} x={x} y="236" width="14" height="536" rx="7" fill="url(#g-post)" />)}

    {/* Message window */}
    <rect x="66" y="128" width="288" height="46" fill="#1b1418" />

    {/* Ring of bulbs around the reels */}
    <rect x="34" y="172" width="352" height="326" rx="30" fill="var(--enamel-deep)" />
    <rect x="34" y="168" width="352" height="324" rx="30" fill="url(#g-chrome)" />
    <rect x="39" y="173" width="342" height="314" rx="26" fill="var(--ring-dark)" />
    <rect x="39" y="173" width="342" height="312" rx="26" fill="var(--ring)" />
    <Bulbs d="M65 180H355A17 17 0 0 1 372 197V461A17 17 0 0 1 355 478H65A17 17 0 0 1 48 461V197A17 17 0 0 1 65 180Z" count={54} size={10.5} on="var(--bulb)" off="var(--bulb-off)" />
    <rect x="56" y="187" width="308" height="284" rx="13" fill="#1b1418" />

    {/* Control deck */}
    <path d="M16 652H404L396 668H24Z" fill="var(--enamel-deep)" opacity=".8" />
    <path d="M18 560H402L420 584H0Z" fill="var(--panel)" /><path d="M0 584H420V646C420 652 416 656 410 656H10C4 656 0 652 0 646Z" fill="var(--panel-shade)" />
    <path d="M0 584H420V640C420 646 416 650 410 650H10C4 650 0 646 0 640Z" fill="var(--panel)" />
    <rect y="582" width="420" height="5" fill="url(#g-chrome)" />

    {/* Pay table, coin tray, kick plate */}
    <rect x="38" y="676" width="344" height="62" rx="12" fill="var(--enamel-deep)" /><rect x="38" y="674" width="344" height="60" rx="12" fill="var(--panel)" />
    <path d="M98 744H322C330 744 332 750 328 755L322 766H98L92 755C88 750 90 744 98 744Z" fill="#1b1418" />
    <path d="M84 758H336C344 758 344 774 334 774H86C76 774 76 758 84 758Z" fill="url(#g-chrome)" />

    {/* Sign */}
    <g transform="translate(0 -6)">
    <path d="M70 134V170M350 124V170" stroke="#5d6d75" strokeWidth="9" />
    <path d={signBoard} fill="var(--enamel-deep)" transform="translate(5 9)" /><path d={signBoard} fill="var(--sign-shade)" transform="translate(2 4)" /><path d={signBoard} fill="var(--sign)" />
    <path d={signBoard} fill="none" stroke="var(--sign-text)" strokeWidth="4" transform="translate(215 80) scale(.955 .895) translate(-215 -80)" />
    <g transform="rotate(-5 214 90)" textAnchor="middle" fontFamily="Yellowtail, 'Brush Script MT', cursive" fontSize={theme.signSize}>
      <text x="209" y="112" fill="var(--sign-text-shadow)">{theme.name}</text><text x="205" y="108" fill="var(--sign-text)">{theme.name}</text>
    </g>
    <g className="star"><g transform="translate(378 32)">
      {[0, 45, 90, 135].map((a, i) => <path key={a} transform={`rotate(${a})`} d={i % 2 ? 'M-24 0L0 -5L24 0L0 5Z' : 'M-40 0L0 -7L40 0L0 7Z'} fill="var(--star)" />)}
      <circle r="9" fill="var(--sign)" />
    </g></g>
    </g>
  </svg>
);
