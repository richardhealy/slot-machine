import type { GameDefinition } from '../types';
import { strip } from './strip';

/** Three reels and one line, like the machines the cabinet is modelled on, with a board to climb onto. */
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
    { id: 'dice', label: 'Dice', kind: 'scatter' },
  ],

  reels: [
    strip(`
      diamond cherry lemon orange dice lemon grapes lemon cherry bell orange cherry lemon
      cherry grapes orange lemon cherry dice bell lemon cherry grapes orange cherry lemon
    `),
    strip(`
      diamond lemon cherry grapes cherry dice orange lemon bell cherry lemon orange cherry
      grapes lemon cherry orange cherry lemon dice bell cherry orange lemon grapes cherry
    `),
    strip(`
      diamond cherry orange dice lemon grapes cherry lemon cherry orange bell lemon cherry
      orange cherry grapes lemon dice cherry lemon bell cherry orange cherry lemon grapes
    `),
  ],

  lines: [[1, 1, 1]],

  board: {
    symbol: 'dice',
    trigger: 3,
    rolls: 5,
    places: [
      { kind: 'start' },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 1 },
      { kind: 'rolls', add: 1 },
      { kind: 'cash', times: 1 },
      { kind: 'move', by: 2 },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 2 },
      { kind: 'cash', times: 1 },
      { kind: 'move', by: -3 },
      { kind: 'rolls', add: 1 },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 3 },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 4 },
      { kind: 'move', by: -4 },
      { kind: 'rolls', add: 1 },
      { kind: 'cash', times: 3 },
      { kind: 'finish', times: 20 },
    ],
  },

  bets: [100, 200, 500, 1000, 2000, 5000, 10000],
  defaultBet: 1000,
  stats: { payback: 0.953, paysEvery: 3.34, board: { every: 82, finishes: 0.467 } },
};
