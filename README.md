# Slot Machine Game

A Vegas-style slot machine built with React, Vite, and TypeScript, and a template for making your own. It is a 1960s cabinet with a lever you can pull, standing in an illustrated scene. It comes with two games and three looks: Starlite (desert motel), Cala Bella (Riviera beach) and North Star (snowy lodge). Each look has its own board game with a story to follow, like the trails on old fruit machines.

It is for play money only. Real-money games need a licence and certified testing.

![A lever pull, a $115 win with coins flying, then postcards switching the machine to a beach and a snowy lodge](docs/images/demo.gif)

**[Get the video](docs/video/board-stories.mp4)** (10 MB, no sound): one trip on each of the three boards, in two minutes. GitHub does not play it, so press "View raw" on its page to download it.

**On this page:** [The games](#the-games) · [The board](#the-board) · [Bonuses and jackpots](#bonuses-and-jackpots) · [Themes](#themes) · [Casino tricks](#casino-tricks) · [Pays and odds](#pays-and-odds) · [Getting started](#getting-started) · [Commands](#commands) · [Make it yours](#make-it-yours) · [API](#api)

## The games

<table>
  <tr><th width="50%">Five reels</th><th width="50%">Three reels</th></tr>
  <tr>
    <td><img src="docs/images/five-reels.jpg" alt="The five-reel machine paying $140, with three wilds in one of its lines"></td>
    <td><img src="docs/images/three-reels.jpg" alt="The three-reel machine paying $100 for three lemons on its one line"></td>
  </tr>
</table>

**Five reels** has 20 lines, all played on every spin, and wilds that stand in for other symbols. Each winning line lights up in turn and says what it pays. **Three reels** is the classic: one line, with its pays printed on the machine.

Pull the lever or press Spin. Sound is made in the browser, with no audio files, and the choice to mute is remembered.

## The board

Three dice on the reels put you on the board. You roll, your piece moves along the trail, and every stop tells a bit of the story and gives you something. You have five rolls to reach the finish. Extra rolls are waiting on the way, and so are places that send you back.

![Rolling the die on the Starlite board: the car drives past the diner, draws a jackpot at the Lucky Horseshoe and reaches the bright lights](docs/images/board.gif)

Every theme has its own journey:

<table>
  <tr><th width="33%">Starlite</th><th width="33%">Cala Bella</th><th width="33%">North Star</th></tr>
  <tr>
    <td><img src="docs/images/board-starlite.jpg" alt="Road to the Bright Lights: a convertible at the World's Biggest Dinosaur, with two gallons left"></td>
    <td><img src="docs/images/board-cala-bella.jpg" alt="Voyage to Treasure Island: a sailing boat at Mermaid rock, where the Minor jackpot lights up"></td>
    <td><img src="docs/images/board-north-star.jpg" alt="Climb to the North Star: a reindeer sleigh at the summit, with coins flying"></td>
  </tr>
  <tr>
    <td>Drive to the bright lights before the tank runs dry.</td>
    <td>Sail to Treasure Island before the wind drops.</td>
    <td>Climb to the summit before the lantern burns out.</td>
  </tr>
</table>

The video shows a whole trip on each, bonuses included. Click the picture, then "View raw" to download it.

[![The video's cover: the Starlite, Cala Bella and North Star boards side by side](docs/images/video-board-stories.jpg)](docs/video/board-stories.mp4)

What the places give:

| Place | What it gives |
| --- | --- |
| Coin | The cash printed on it |
| Die | One more roll |
| Green arrows | A jump forward |
| Red arrows | A slide back |
| Ticket | Four free spins, played on the reels before you return to the board |
| Pile of coins | A hold and spin, starting with six coins |
| Crown | A draw for the Mini, Minor or Major jackpot |
| Finish | The big prize, and the end of the trip |

Both games have a board. The three-reel game has no other bonuses, so its ticket, coins and crown are cash prizes instead, and its finish pays twice as much.

**To try it without waiting for three dice**, press "Try the board". Free spins and hold and spin have a "Try it" button under "Pays and odds". These practice rounds are real rounds that include the bonus, but nothing is won or lost.

The board is pure luck: the server has rolled every die before the trip starts. If you leave halfway, you still get everything the trip won.

## Bonuses and jackpots

These belong to the five-reel game. They can start on the reels or on the board.

**Free spins.** Three tickets give 6 spins, four give 10 and five give 15. Every win raises the multiplier by one, up to ×3. The scenery changes for the round:

<table>
  <tr><th width="33%">Starlite</th><th width="33%">Cala Bella</th><th width="33%">North Star</th></tr>
  <tr>
    <td><img src="docs/images/free-spins-starlite.jpg" alt="Night over the motel, with its neon and windows lit"></td>
    <td><img src="docs/images/free-spins-cala-bella.jpg" alt="Fireworks and lanterns over the beach at night"></td>
    <td><img src="docs/images/free-spins-north-star.jpg" alt="Bright northern lights over the lodge"></td>
  </tr>
</table>

**Hold and spin.** Six or more coins lock in place while the rest respins three times. Every new coin starts the count again. Then all the coins pay.

![The hold and spin board with ten coins locked in place, one of them a Minor jackpot](docs/images/hold-and-spin.jpg)

**Jackpots.** Mini, Minor, Major and Grand grow with every bet, and everyone who plays the same bet size shares them. The first three are printed on coins, and drawn on the board. Filling all 15 places with coins wins the Grand.

## Themes

Pick a postcard to change the machine and its scenery.

<table>
  <tr><th width="33%">Starlite</th><th width="33%">Cala Bella</th><th width="33%">North Star</th></tr>
  <tr>
    <td><img src="docs/images/theme-starlite.jpg" alt="Starlite: a teal machine at a desert motel at sunset"></td>
    <td><img src="docs/images/theme-cala-bella.jpg" alt="Cala Bella: a yellow machine on a sunny Riviera beach"></td>
    <td><img src="docs/images/theme-north-star.jpg" alt="North Star: a red machine by a snowy lodge"></td>
  </tr>
</table>

The machine is drawn on one grid, so it scales from phones to large monitors. People who ask their system for reduced motion get instant results.

<p align="center">
  <img src="docs/images/phone-starlite.jpg" alt="Starlite with five reels on a phone" width="250">
  <img src="docs/images/phone-cala-bella.jpg" alt="Cala Bella with three reels on a phone" width="250">
  <img src="docs/images/phone-north-star.jpg" alt="The North Star board on a phone" width="250">
</p>

## Casino tricks

Real machines use two tricks to make losing feel like nearly winning:

- **Losses played as wins.** Bet $10, get $4 back, and the machine lights up as if you had won. You are $6 down.
- **Staged near misses.** Losing spins show the big prize just out of reach far more often than chance would.

This machine leaves both off. A payout below the bet is shown as money back, without lights or coins, and near misses happen only by chance.

The "Casino tricks" switch turns them on, to show how they work. Here is the same $7.50 payout both ways:

<table>
  <tr><th width="50%">Off</th><th width="50%">On</th></tr>
  <tr>
    <td><img src="docs/images/tricks-off.jpg" alt="Tricks off: the machine says $7.50 back from a $10 bet"></td>
    <td><img src="docs/images/tricks-on.jpg" alt="Tricks on: the machine says You won $7.50, and a card explains that this is a loss of $2.50, played as a win"></td>
  </tr>
</table>

With tricks on, the machine celebrates small losses and stages a near miss on one losing spin in five, and a card says so each time it does. The tricks change the picture after the money is settled, so the odds stay the same. The code is in `packages/engine/src/tricks.ts`.

## Pays and odds

The published payback is measured by simulation, checked by the tests, and shown to players in the game with every pay, bonus rule and line.

<details>
<summary>See the whole page</summary>

<p align="center"><img src="docs/images/pays-and-odds.png" alt="The Pays and odds page: pays for each symbol, bonus rules, all 20 lines, the 96.2% payback and what the player has won or lost so far" width="620"></p>

</details>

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
| Odds, pays, lines, bets, bonuses, jackpots, and what each place on the board gives | `packages/engine/src/games/` (one file per game) |
| Colours, name on the sign, scenery | `packages/frontend/src/themes/` (one file per theme) |
| The story, map and piece of a board | `packages/frontend/src/themes/boards/` (one file per theme) |
| Symbol artwork | `packages/frontend/src/components/SymbolArt.tsx` |
| Sounds | `packages/frontend/src/game/sound.ts` |
| Shape of the machine | `Cabinet.tsx` and `SlotMachine.css` in `packages/frontend/src/components/` |

### Change or add a game

A game is one file, and the server, the screen and the simulator all read it. Every field is explained in `packages/engine/src/types.ts`.

1. Edit a file in `games/`, or copy one and add it to the list in `packages/engine/src/index.ts`. The first in the list is the default.
2. The strips use the symbols' ids. A new symbol called `plum` also needs a drawing called `sym-plum` in `SymbolArt.tsx`.

   ![The twelve symbols with their ids: seven, diamond, bell, bar, grapes, orange, lemon, cherry, wild, ticket, coin and dice](docs/images/symbols.png)

3. Reels stop on every strip position with equal chance, so a symbol gets rarer by appearing less often on the strips.
4. Run `pnpm simulate`. It prints the payback, how often the game pays, what each bonus is worth, and how often each jackpot falls:

```
Five reels (grand-tour), 2,000,000 spins, seed 101
  Payback                   96.25% ± 0.47%
    from lines              48.28% (exact: 48.15%)
    from free spins         14.55%
    from hold and spin      14.96%
    from the board          18.45%
  Pays anything             1 in 3.24
  Board                     1 in 146, worth 26.9x the bet
    reaches the finish      47.35%, after 5.5 rolls on average
  ...
```

5. Put the measured numbers in `stats`, the board's included. `pnpm test` fails if they are not true.

To run one game, a number of spins and a fixed seed: `pnpm simulate grand-tour 5000000 42`.

### Add a theme

All paths here are inside `packages/frontend/src`.

1. Copy `themes/starlite.tsx` to a new file and change `id`, `name` and `colors`. Every colour is described in `themes/types.ts`.
2. Redraw `Scene`. It is an SVG on a 1600 x 1000 grid. Keep the middle simple, because the machine stands there and phones show little else. `themes/scenery.tsx` has ready-made suns, stars, light bulbs and palms.
3. Put what should light up during bonus rounds inside `<BonusLight on={bonus}>`.
4. Copy a file in `themes/boards/` for the board, and write your own journey. It needs a name and a line for the start and each of the 19 places on the way, in the same order as `places` in the game files, and two endings. Both games share the story, so a line should fit whatever the place gives: a cash prize in one game may be free spins in the other. The trail draws itself, for wide and tall screens.
5. Add the theme to the list in `themes/index.ts`. The first one is the default, and its postcard is made from the scene. With a single theme in the list, the postcards are hidden.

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
    "board": {             // Only when three dice came up
      "turns": [{ "die": 4, "stops": [{ "place": 4, "win": 1000 }], "left": 4 }, ...],
      "finished": true,
      "win": 25000
    },
    "win": 750
  },
  "player": { "balance": 99750, "jackpots": { ... }, ... }
}
```

Requests that cannot be played get a 400 with `{ "error": "...", "code": "bad-bet" }` and cost nothing.
