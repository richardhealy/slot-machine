import type { GameDefinition } from '../types';
import { strip } from './strip';

/** Five reels, 20 lines, free spins with a climbing multiplier, hold-and-spin with four jackpots, and a board. */
export const grandTour: GameDefinition = {
  id: 'grand-tour',
  name: 'Five reels',
  rows: 3,

  // `pays` is in line bets, and a line bet is a twentieth of the bet: 20 gives the bet back.
  symbols: [
    { id: 'seven', label: 'Sevens', pays: { 3: 100, 4: 300, 5: 1500 } },
    { id: 'diamond', label: 'Diamonds', pays: { 3: 50, 4: 200, 5: 800 } },
    { id: 'bell', label: 'Bells', pays: { 3: 35, 4: 120, 5: 400 } },
    { id: 'bar', label: 'Bars', pays: { 3: 25, 4: 90, 5: 300 } },
    { id: 'grapes', label: 'Grapes', pays: { 3: 20, 4: 60, 5: 200 } },
    { id: 'orange', label: 'Oranges', pays: { 3: 15, 4: 50, 5: 150 } },
    { id: 'lemon', label: 'Lemons', pays: { 3: 10, 4: 40, 5: 120 } },
    { id: 'cherry', label: 'Cherries', pays: { 3: 10, 4: 30, 5: 100 } },
    { id: 'wild', label: 'Wild', kind: 'wild' },
    { id: 'ticket', label: 'Tickets', kind: 'scatter' },
    { id: 'coin', label: 'Coins', kind: 'coin' },
    { id: 'dice', label: 'Dice', kind: 'scatter' },
  ],

  reels: [
    strip(`
      orange bell lemon orange diamond grapes coin coin orange grapes bar dice cherry diamond lemon grapes cherry
      lemon ticket lemon seven cherry grapes lemon cherry coin cherry bar orange bell bar bell
    `),
    strip(`
      lemon diamond grapes coin coin orange bar lemon ticket orange lemon seven grapes cherry bell orange
      cherry orange bar cherry coin bell dice lemon wild bar grapes cherry bell lemon cherry grapes diamond
    `),
    strip(`
      grapes lemon seven grapes orange bar orange coin coin coin bar lemon wild lemon cherry bell orange lemon
      grapes bell orange dice bell diamond cherry lemon grapes cherry ticket cherry diamond bar cherry
    `),
    strip(`
      bell orange coin coin bell cherry diamond dice orange lemon bell cherry orange bar grapes lemon grapes
      diamond lemon cherry bar ticket coin orange lemon bar wild cherry grapes cherry seven lemon grapes
    `),
    strip(`
      diamond orange cherry coin coin grapes lemon dice grapes lemon bell bar lemon bar seven bell coin lemon bar
      grapes cherry orange bell cherry diamond ticket cherry orange grapes lemon orange cherry
    `),
  ],

  lines: [
    [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
    [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0],
    [2, 1, 1, 1, 2], [1, 0, 1, 2, 1], [1, 2, 1, 0, 1], [0, 1, 0, 1, 0], [2, 1, 2, 1, 2],
    [1, 1, 0, 1, 1], [1, 1, 2, 1, 1], [0, 0, 2, 0, 0], [2, 2, 0, 2, 2], [0, 2, 0, 2, 0],
  ],

  bets: [100, 200, 500, 1000, 2000, 5000, 10000],
  defaultBet: 1000,

  freeSpins: {
    symbol: 'ticket',
    awards: { 3: 6, 4: 10, 5: 15 },
    retrigger: 5,
    maxMultiplier: 3,
    // More wilds than the normal strips, and no coins
    reels: [
      strip(`
        lemon bell cherry bar orange seven bar orange bar orange cherry grapes lemon cherry lemon cherry grapes
        cherry diamond grapes bell lemon diamond grapes lemon orange bell ticket
      `),
      strip(`
        cherry wild diamond orange seven bar grapes lemon orange cherry orange bar wild cherry bell bar cherry
        grapes lemon ticket lemon grapes wild bell lemon orange cherry grapes bell diamond lemon
      `),
      strip(`
        cherry grapes lemon orange bar cherry lemon grapes orange ticket bell cherry bar grapes bell diamond
        lemon bell grapes bar orange wild orange wild cherry diamond seven lemon cherry wild lemon
      `),
      strip(`
        lemon orange lemon grapes wild cherry orange lemon wild bar wild bar grapes cherry bell cherry ticket
        diamond grapes bell diamond lemon bar cherry seven grapes bell orange lemon orange cherry
      `),
      strip(`
        cherry bar grapes orange bell lemon grapes orange diamond bell seven bell lemon diamond lemon cherry
        lemon ticket cherry orange cherry grapes bar lemon cherry grapes orange bar
      `),
    ],
  },

  hold: {
    symbol: 'coin',
    trigger: 6,
    respins: 3,
    land: [1, 20],
    coins: [
      { times: 1, weight: 540 },
      { times: 2, weight: 220 },
      { times: 3, weight: 100 },
      { times: 5, weight: 45 },
      { times: 10, weight: 10 },
      { jackpot: 'mini', weight: 11 },
      { jackpot: 'minor', weight: 4 },
      { jackpot: 'major', weight: 1 },
    ],
    fullGrid: 'grand',
  },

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
      { kind: 'freeSpins', spins: 4 },
      { kind: 'cash', times: 1 },
      { kind: 'move', by: -3 },
      { kind: 'rolls', add: 1 },
      { kind: 'cash', times: 1 },
      { kind: 'hold', coins: 6 },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 1 },
      { kind: 'cash', times: 2 },
      { kind: 'jackpots', weights: { mini: 40, minor: 5, major: 1 } },
      { kind: 'move', by: -4 },
      { kind: 'rolls', add: 1 },
      { kind: 'cash', times: 5 },
      { kind: 'finish', times: 10 },
    ],
  },

  jackpots: [
    { id: 'mini', label: 'Mini', seed: 10, share: 0.004 },
    { id: 'minor', label: 'Minor', seed: 30, share: 0.004 },
    { id: 'major', label: 'Major', seed: 150, share: 0.003 },
    { id: 'grand', label: 'Grand', seed: 1000, share: 0.003 },
  ],

  stats: { payback: 0.962, paysEvery: 3.23, board: { every: 148, finishes: 0.468 } },
};
