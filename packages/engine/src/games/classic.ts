import type { GameDefinition } from '../types';
import { strip } from './strip';

/** Three reels and one line, like the machines the cabinet is modelled on. */
export const classic: GameDefinition = {
  id: 'classic',
  name: 'Three reels',
  rows: 3,

  // One line, so `pays` is simply multiples of the bet
  symbols: [
    { id: 'cherry', label: 'Cherries', pays: { 1: 1, 2: 2, 3: 5 } },
    { id: 'lemon', label: 'Lemons', pays: { 3: 10 } },
    { id: 'orange', label: 'Oranges', pays: { 3: 20 } },
    { id: 'grapes', label: 'Grapes', pays: { 3: 40 } },
    { id: 'bell', label: 'Bells', pays: { 3: 80 } },
    { id: 'diamond', label: 'Diamonds', pays: { 3: 250 } },
  ],

  reels: [
    strip(`
      diamond cherry lemon orange cherry grapes lemon cherry bell orange cherry lemon
      cherry grapes orange lemon cherry bell lemon cherry grapes orange cherry lemon
    `),
    strip(`
      diamond lemon cherry grapes cherry orange lemon bell cherry lemon orange cherry
      grapes lemon cherry orange cherry lemon bell cherry orange lemon grapes cherry
    `),
    strip(`
      diamond cherry orange lemon grapes cherry lemon cherry orange bell lemon cherry
      orange cherry grapes lemon cherry lemon bell cherry orange cherry lemon grapes
    `),
  ],

  lines: [[1, 1, 1]],
  bets: [100, 200, 500, 1000, 2000, 5000, 10000],
  defaultBet: 1000,
  stats: { payback: 0.947, paysEvery: 2.81 },
};
