import type { ComponentType, ReactNode } from 'react';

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

export interface Tale {
  name: string;
  line: string;
}

export interface GroundProps {
  /** Size of the map. It is wide on desktops and tall on phones. */
  w: number;
  h: number;
  /** Where the sky meets the land. */
  horizon: number;
  /** The finish, so the sky can glow behind it. */
  goal: { x: number; y: number };
}

/** The board game, told as a journey. The game files decide what each place gives; this gives it a story and a look. */
export interface ThemeBoard {
  title: string;
  goal: string;
  /** What every roll uses up. */
  fuel: { one: string; many: string; Icon: ComponentType };
  /** The start and every place on the way, in the order of the game files. */
  places: Tale[];
  arrived: Tale;
  /** Told when the rolls run out on the way. */
  stranded: Tale;
  /** Colours of the trail, and of the part already travelled. */
  trail: { edge: string; road: string; line: string; dash?: string; done: string };
  Ground: ComponentType<GroundProps>;
  /** Stands behind the finish, on (0, 0), up to 190 high and 400 wide. */
  Destination: ComponentType;
  /** Drawn behind a place, by its number. The place is a disc of radius 40 on (0, 0), so draw above it, from -20 up to -95. */
  landmarks: Record<number, ReactNode>;
  /** Small scenery for the gaps, used in turn. It stands on (0, 0). */
  decor: ReactNode[];
  /** The player's piece, facing right and standing on (0, 0), about 110 wide. */
  Piece: ComponentType;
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
  board: ThemeBoard;
}
