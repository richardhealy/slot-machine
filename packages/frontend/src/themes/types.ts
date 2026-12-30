import type { ComponentType } from 'react';

/** Every colour the machine uses. Each key becomes a CSS variable, e.g. enamelDark -> --enamel-dark. */
export interface ThemeColors {
  /** Cabinet paint, from the lit edge to the deepest shadow. */
  enamelLight: string;
  enamel: string;
  enamelDark: string;
  enamelDeep: string;
  /** Text printed straight onto the cabinet. */
  onEnamel: string;
  /** The ring of bulbs around the reels, and the payline. */
  ring: string;
  ringDark: string;
  bulb: string;
  bulbOff: string;
  /** Control deck, pay table and postcards. */
  panel: string;
  panelShade: string;
  ink: string;
  /** Spin button and lever ball. */
  action: string;
  actionLight: string;
  actionDark: string;
  onAction: string;
  /** Sign on top of the machine. */
  sign: string;
  signShade: string;
  signText: string;
  signTextShadow: string;
  star: string;
  /** Shadow the machine drops on the ground, and the colour behind the scene. */
  groundShadow: string;
  backdrop: string;
}

export interface SceneProps {
  /** True during free spins and hold and spin. Wrap what should light up in <BonusLight on={bonus}>. */
  bonus?: boolean;
}

export interface Theme {
  id: string;
  /** Lettered on the sign. */
  name: string;
  /** Size of the sign lettering. Lower it for longer names. */
  signSize: number;
  colors: ThemeColors;
  /** Full-bleed SVG behind the machine. Draw it on a 1600 x 1000 grid with the ground at the bottom. */
  Scene: ComponentType<SceneProps>;
}
