# Slot Machine Game

A Vegas-style slot machine built with React, Vite, and TypeScript, and a template for making your own. It is a 1960s cabinet with a lever you can pull, standing in an illustrated scene. It comes with two games and three looks: Starlite (desert motel), Cala Bella (Riviera beach) and North Star (snowy lodge).

It is for play money only. Real-money games need a licence and certified testing.

## Features

- **Two games**: Five reels with 20 lines and wilds, or a classic with three reels and one line.
- **Free spins**: Three tickets start a round where every win raises the multiplier. The scenery changes too: night falls on the motel, fireworks go up over the beach, the northern lights fill the sky.
- **Hold and spin**: Six coins lock in place while the rest respins.
- **Jackpots**: Mini, Minor, Major and Grand grow with every bet and are shared by everyone who plays the same bet size.
- **Honest odds**: The published payback is measured, shown to players under "Pays and odds", and checked by the tests.
- **Casino tricks, given away**: See [below](#casino-tricks).
- **Sound**: Made in the browser, with no audio files. The choice to mute is remembered.
- **Themes**: Pick a postcard to change the machine and its scenery.
- **Any screen**: The machine is drawn on one grid and scales from phones to large monitors. People who ask their system for reduced motion get instant results.

## Technologies Used

- **React**: Frontend framework for building the UI components.
- **TypeScript**: For type safety and better development experience.
- **Vite**: A fast build tool and development server.
- **Fastify**: The backend that decides every spin and keeps the balances.
- **pnpm**: Fast, disk space-efficient package manager.
- **CSS**: For styling the components and creating smooth animations.

## Getting Started

### Prerequisites

- **Node.js**: Ensure you have Node.js installed on your machine.
- **pnpm**: Install pnpm if you don't have it:

```
npm install -g pnpm
```

## Installation

### Clone the repository:

```
git clone https://github.com/your-username/slot-machine.git
cd slot-machine
pnpm install
```

### Run the development server:

```
pnpm dev
```

Open the game in your browser: Navigate to http://localhost:5173 to see the slot machine in action. (Note: Vite typically uses port 5173.)

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the backend and the game |
| `pnpm test` | Tests the engine and the backend, and simulates 6 million spins to check the published odds |
| `pnpm simulate` | Plays every game 2 million times and prints how it behaves |
| `pnpm build` | Builds everything |
| `pnpm --filter frontend demo` | Runs the game without a backend. `build:demo` builds it that way for static hosting. |

## How it fits together

- `packages/engine`: the rules. Game files, the code that plays a round, the simulator, and the casino that keeps balances and jackpots. It knows nothing about screens or servers.
- `packages/backend`: puts the casino behind an API and saves it to `packages/backend/data/casino.json`. Set `DATA_FILE` or `PORT` to change where.
- `packages/frontend`: plays back what the backend decided.

The backend decides the whole round before the reels stop, bonuses included, using Node's cryptographic random numbers. The browser never sends a balance or a result, so editing the page changes nothing but the picture.

## Make it yours

| To change | Edit |
| --- | --- |
| Odds, pays, lines, bets, bonuses, jackpots | `packages/engine/src/games/` (one file per game) |
| Colours, name on the sign, scenery | `packages/frontend/src/themes/` (one file per theme) |
| Symbol artwork | `packages/frontend/src/components/SymbolArt.tsx` |
| Sounds | `packages/frontend/src/game/sound.ts` |
| Shape of the machine | `Cabinet.tsx` and `SlotMachine.css` in `packages/frontend/src/components/` |

### Change or add a game

A game is one file, and the server, the screen and the simulator all read it. Every field is explained in `packages/engine/src/types.ts`.

1. Edit a file in `games/`, or copy one and add it to the list in `packages/engine/src/index.ts`. The first in the list is the default.
2. Reels stop on every strip position with equal chance, so a symbol gets rarer by appearing less often on the strips.
3. Run `pnpm simulate`. It prints the payback, how often the game pays, what each bonus is worth, and how often each jackpot falls:

```
Five reels (grand-tour), 2,000,000 spins, seed 101
  Payback                   95.02% ± 0.47%
    from lines              53.56% (exact: 53.56%)
    from free spins         22.67%
    from hold and spin      18.79%
  Pays anything             1 in 3.06
  Free spins                1 in 135, worth 30.7x the bet
  ...
```

4. Put the measured numbers in `stats`. `pnpm test` fails if they are not true.

To run one game, a number of spins and a fixed seed: `pnpm simulate grand-tour 5000000 42`.

### Add a theme

All paths here are inside `packages/frontend/src`.

1. Copy `themes/starlite.tsx` to a new file and change `id`, `name` and `colors`. Every colour is described in `themes/types.ts`.
2. Redraw `Scene`. It is an SVG on a 1600 x 1000 grid. Keep the middle simple, because the machine stands there and phones show little else. `themes/scenery.tsx` has ready-made suns, stars, light bulbs and palms.
3. Put what should light up during bonus rounds inside `<BonusLight on={bonus}>`.
4. Add the theme to the list in `themes/index.ts`. The first one is the default, and its postcard is made from the scene. With a single theme in the list, the postcards are hidden.

## Casino tricks

Real machines use two tricks to make losing feel like nearly winning:

- **Losses played as wins.** Bet $10, get $4 back, and the machine lights up as if you had won. You are $6 down.
- **Staged near misses.** Losing spins show the big prize just out of reach far more often than chance would.

This machine leaves both off. A payout below the bet is shown as "$4 back from a $10 bet", without lights or coins, and near misses happen only by chance.

The "Casino tricks" switch turns them on, to show how they work. The machine then celebrates small losses and stages a near miss on one losing spin in five, and a card says so each time it does. The tricks change the picture after the money is settled, so the odds stay the same. The code is in `packages/engine/src/tricks.ts`.

## API

Money is always in whole cents. A player is a random cookie, given on the first spin.

| Request | Answer |
| --- | --- |
| `GET /api/player` | Balance, spins, total bet and won, and the jackpots |
| `GET /api/jackpots` | The jackpots alone, by game and bet size |
| `POST /api/spin` | One round, and the player after it |
| `POST /api/refill` | A fresh $1,000, only for players who cannot afford any bet |

A spin takes a game, one of its allowed bets, and whether tricks may be used:

```
{ "game": "grand-tour", "bet": 1000, "tricks": false }
```

It answers with everything that happens, in order:

```
{
  "round": {
    "bet": 1000,
    "base": { "stops": [...], "grid": [["bar", "lemon", "cherry"], ...], "lines": [...], "win": 750 },
    "hold": { ... },       // Only when hold and spin was won
    "freeSpins": { ... },  // Only when free spins were won
    "win": 750
  },
  "player": { "balance": 99750, "jackpots": { ... }, ... }
}
```

Requests that cannot be played get a 400 with `{ "error": "...", "code": "bad-bet" }` and cost nothing.
