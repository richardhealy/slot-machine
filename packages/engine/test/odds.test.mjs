import assert from 'node:assert/strict';
import { test } from 'node:test';
import engine from '../dist/index.js';

// The published odds are shown to players, so they have to be true.
const { GAMES, exactLinePayback, seededRng, simulate } = engine;

for (const game of GAMES) {
  test(`${game.id}: published odds match a simulation`, () => {
    const r = simulate(game, 3_000_000, seededRng(2024));
    const exact = exactLinePayback(game);
    const say = `payback ${r.payback.toFixed(4)} ± ${r.margin.toFixed(4)}, pays 1 in ${r.paysEvery.toFixed(3)}`;
    assert.ok(Math.abs(r.payback - game.stats.payback) < 3.5 * r.margin, `${say}, published ${game.stats.payback}`);
    assert.ok(Math.abs(r.paysEvery - game.stats.paysEvery) < 0.02, `${say}, published 1 in ${game.stats.paysEvery}`);
    const { every, finishes } = game.stats.board;
    assert.ok(Math.abs(r.boardEvery / every - 1) < 0.04, `the board comes up 1 in ${r.boardEvery.toFixed(1)}, published 1 in ${every}`);
    assert.ok(Math.abs(r.boardFinishes - finishes) < 0.02, `${r.boardFinishes.toFixed(3)} of trips finish, published ${finishes}`);
    assert.ok(Math.abs(r.from.lines - exact) < 0.01, `lines ${r.from.lines}, exact ${exact}`);
    assert.ok(r.payback < 1, 'the house loses');
  });
}
