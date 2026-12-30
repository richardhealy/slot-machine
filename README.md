# Slot Machine Game

A web-based slot machine built with React, Vite, and TypeScript, and a template for making your own. It is a 1960s cabinet with a lever you can pull, standing in an illustrated scene. Each look is one theme file, and three come with it: Starlite (desert motel), Cala Bella (Riviera beach) and North Star (snowy lodge).

## Features

- **Spin Reels**: Press "Spin", or drag the lever down and let go.
- **Themes**: Pick a postcard to change the machine and its scenery. The choice is remembered.
- **Randomized Symbols**: The symbols on the reels are randomly generated, with the winning symbol appearing in the second row.
- **Betting System**: Players can place bets and win or lose virtual currency based on the outcome of the spin.
- **Smooth Animations**: The reels are 3D drums that land on the result from the API. Wins light up the line and throw coins. People who ask their system for reduced motion get instant results instead.
- **Any Screen**: The machine is drawn on one grid and scales from phones to large monitors.

## Technologies Used

- **React**: Frontend framework for building the UI components.
- **TypeScript**: For type safety and better development experience.
- **Vite**: A fast build tool and development server.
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

## Make it yours

All paths are inside `packages/frontend/src`.

| To change | Edit |
| --- | --- |
| Colours, name on the sign, scenery | `themes/` (one file per theme) |
| Reel symbol artwork | `components/SymbolArt.tsx` |
| Starting balance, bet steps, payouts shown | `game/config.ts` |
| Shape of the machine | `components/Cabinet.tsx` and `components/SlotMachine.css` |

### Add a theme

1. Copy `themes/starlite.tsx` to a new file and change `id`, `name` and `colors`. Every colour is described in `themes/types.ts`.
2. Redraw `Scene`. It is an SVG on a 1600 x 1000 grid. Keep the middle simple, because the machine stands there and phones show little else. `themes/scenery.tsx` has ready-made suns, stars, light bulbs and palms.
3. Add the theme to the list in `themes/index.ts`. The first one is the default, and its postcard is made from the scene. With a single theme in the list, the postcards are hidden.

The order and values of the symbols are also in `packages/backend/src/index.ts`, which decides the results. Change both together.

## API

The game expects a backend API endpoint at /api/spin that accepts a POST request with the following payload:

```
{
  "bet": number
}
```

The API should respond with the following JSON structure:

```
{
  "positions": [0, 2, 4], // Array of winning symbol positions for each reel
  "winAmount": number // Amount the player wins
}
```
