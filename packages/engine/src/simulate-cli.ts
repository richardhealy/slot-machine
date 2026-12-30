import { GAMES, exactLinePayback, seededRng, simulate } from './index';

// pnpm simulate [game] [spins] [seed]
const [only, spins = '2000000', seed = String(Date.now() % 1e9)] = process.argv.slice(2).filter((a) => a !== '--');
const percent = (n: number) => `${(n * 100).toFixed(2)}%`;
const oneIn = (n: number) => (Number.isFinite(n) ? `1 in ${n < 10 ? n.toFixed(2) : Math.round(n)}` : 'never');
const row = (label: string, value: string) => console.log(`  ${label.padEnd(26)}${value}`);

const games = only ? GAMES.filter((g) => g.id === only) : GAMES;
if (!games.length) {
  console.error(`Unknown game "${only}". Pick one of: ${GAMES.map((g) => g.id).join(', ')}`);
  process.exit(1);
}

for (const game of games) {
  const r = simulate(game, Number(spins), seededRng(Number(seed)));
  console.log(`\n${game.name} (${game.id}), ${r.spins.toLocaleString('en-US')} spins, seed ${seed}`);
  row('Payback', `${percent(r.payback)} ± ${percent(r.margin)}`);
  row('  from lines', `${percent(r.from.lines)} (exact: ${percent(exactLinePayback(game))})`);
  if (game.freeSpins) row('  from free spins', percent(r.from.freeSpins));
  if (game.hold) row('  from hold and spin', percent(r.from.hold));
  if (game.board) row('  from the board', percent(r.from.board));
  if (game.jackpots) row('  waiting in jackpots', percent(r.from.growth));
  row('Pays anything', oneIn(r.paysEvery));
  row('Pays more than the bet', oneIn(r.profitEvery));
  row('Wins smaller than the bet', percent(r.smallerThanBet));
  if (game.freeSpins) row('Free spins', `${oneIn(r.freeSpinsEvery)}, worth ${r.averageFreeSpins.toFixed(1)}x the bet`);
  if (game.hold) row('Hold and spin', `${oneIn(r.holdEvery)}, worth ${r.averageHold.toFixed(1)}x the bet`);
  if (game.board) {
    row('Board', `${oneIn(r.boardEvery)}, worth ${r.averageBoard.toFixed(1)}x the bet`);
    row('  reaches the finish', `${percent(r.boardFinishes)}, after ${r.averageRolls.toFixed(1)} rolls on average`);
  }
  for (const j of game.jackpots ?? []) row(`${j.label} jackpot`, oneIn(r.spins / r.jackpots[j.id]));
  row('Biggest win', `${r.biggest.toFixed(1)}x the bet`);
  row('Swing (std. deviation)', `${r.swing.toFixed(2)} bets`);
}
