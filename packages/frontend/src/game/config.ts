// Game rules shared by the UI. The order and values here must match
// packages/backend/src/index.ts: the API answers with indexes into this list.

export type SymbolId = 'cherry' | 'lemon' | 'orange' | 'grapes' | 'bell' | 'diamond';

export interface GameSymbol {
  id: SymbolId;
  label: string;
  /** Three of these on the centre line pay `bet * value`. */
  value: number;
}

export const SYMBOLS: GameSymbol[] = [
  { id: 'cherry', label: 'Cherries', value: 10 },
  { id: 'lemon', label: 'Lemons', value: 20 },
  { id: 'orange', label: 'Oranges', value: 30 },
  { id: 'grapes', label: 'Grapes', value: 40 },
  { id: 'bell', label: 'Bells', value: 50 },
  { id: 'diamond', label: 'Diamonds', value: 100 },
];

export const REEL_COUNT = 3;
export const STARTING_BALANCE = 1000;
export const STARTING_BET = 10;

/** Stops for the - and + buttons. Any whole number can still be typed. */
export const BET_STEPS = [1, 5, 10, 25, 50, 100, 250, 500, 1000];

export const randomSymbol = () => Math.floor(Math.random() * SYMBOLS.length);
