import { classic } from './games/classic';
import { grandTour } from './games/grand-tour';
import type { GameDefinition } from './types';

/** Every game on offer. The first is the default. */
export const GAMES: GameDefinition[] = [grandTour, classic];

export * from './casino';
export * from './play';
export * from './rng';
export * from './simulate';
export * from './tricks';
export * from './types';
