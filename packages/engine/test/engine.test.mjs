import assert from 'node:assert/strict';
import { test } from 'node:test';
import engine from '../dist/index.js';

const { GAMES, Casino, countSymbol, evaluateLines, exactLinePayback, gridAt, isSmallWin, jackpotsIn, playRound, practiceRound, seedPots, seededRng, simulate, stageNearMiss, STARTING_BALANCE } = engine;
const tour = GAMES.find((g) => g.id === 'grand-tour');
const classic = GAMES.find((g) => g.id === 'classic');
const near = (actual, expected, allowed, what) => assert.ok(Math.abs(actual - expected) <= allowed, `${what}: ${actual} is not within ${allowed} of ${expected}`);

/** Builds a grid from rows as they look on screen. */
const grid = (...rows) => rows[0].split(' ').map((_, reel) => rows.map((r) => r.split(' ')[reel]));
const middleLine = (row) => evaluateLines(tour, grid('seven bell orange lemon bar', row, 'bar orange bell seven lemon'), 2000).filter((w) => w.line === 0);

for (const game of GAMES) {
  test(`${game.id}: the game file is consistent`, () => {
    const ids = new Set(game.symbols.map((s) => s.id));
    const strips = [...game.reels, ...(game.freeSpins?.reels ?? [])];
    for (const strip of strips) for (const s of strip) assert.ok(ids.has(s), `unknown symbol ${s}`);
    for (const line of game.lines) {
      assert.equal(line.length, game.reels.length);
      assert.ok(line.every((row) => row >= 0 && row < game.rows));
    }
    assert.equal(new Set(game.lines.map(String)).size, game.lines.length, 'lines repeat');
    assert.ok(game.bets.includes(game.defaultBet));
    for (const bet of game.bets) assert.equal(bet % game.lines.length, 0, `bet ${bet} does not split over the lines`);
    // Two scatters in one reel window would break the "three reels" promise
    for (const scatter of game.symbols.filter((s) => s.kind === 'scatter')) {
      for (const strip of strips) strip.forEach((_, i) => assert.ok(countSymbol(gridAt([strip], [i], game.rows), scatter.id) <= 1, `two ${scatter.id} in one window`));
    }
    const { places } = game.board;
    assert.equal(places[0].kind, 'start');
    assert.equal(places.at(-1).kind, 'finish');
    places.forEach((place, i) => {
      if (place.kind === 'freeSpins') assert.ok(game.freeSpins);
      if (place.kind === 'hold') assert.ok(game.hold && place.coins < game.reels.length * game.rows);
      if (place.kind === 'jackpots') for (const id of Object.keys(place.weights)) assert.ok(game.jackpots.some((j) => j.id === id));
      if (place.kind !== 'move') return;
      const to = places[i + place.by];
      assert.ok(to && !['move', 'start', 'finish'].includes(to.kind), `the move at ${i} leads nowhere useful`);
    });
  });
}

test('lines pay from the left, without gaps', () => {
  assert.deepEqual(middleLine('cherry cherry cherry grapes cherry'), [{ line: 0, symbol: 'cherry', count: 3, amount: 1000 }]);
  assert.deepEqual(middleLine('grapes cherry cherry cherry cherry'), []);
  assert.deepEqual(middleLine('cherry cherry grapes cherry cherry'), []);
});

test('wilds stand in for paying symbols, but not for tickets or coins', () => {
  assert.equal(middleLine('grapes wild grapes wild grapes')[0].count, 5);
  assert.equal(middleLine('grapes wild wild wild lemon')[0].count, 4);
  assert.deepEqual(middleLine('ticket wild wild wild ticket'), []);
  assert.deepEqual(middleLine('coin wild wild coin coin'), []);
});

test('multipliers raise line wins', () => {
  const g = grid('seven bell orange lemon bar', 'cherry cherry cherry grapes lemon', 'bar orange bell seven lemon');
  assert.equal(evaluateLines(tour, g, 2000, 3)[0].amount, 3000);
});

test('classic pays one, two and three cherries', () => {
  const pay = (row) => evaluateLines(classic, grid('bell bell bell', row, 'bell bell bell'), 100)[0]?.amount ?? 0;
  assert.deepEqual([pay('cherry lemon bell'), pay('cherry cherry bell'), pay('cherry cherry cherry'), pay('lemon cherry cherry'), pay('diamond diamond diamond')], [100, 200, 500, 0, 25000]);
});

test('every round adds up, in whole cents', () => {
  const rng = seededRng(1);
  const pots = seedPots(tour, 100);
  let holds = 0, frees = 0;
  for (let i = 0; i < 60000; i++) {
    const r = playRound(tour, 100, pots, rng);
    assert.ok(Number.isInteger(r.win) && r.win >= 0);
    assert.equal(r.win, r.base.win + (r.hold?.win ?? 0) + (r.freeSpins?.win ?? 0) + (r.board?.win ?? 0));
    assert.equal(Boolean(r.hold), countSymbol(r.base.grid, 'coin') >= tour.hold.trigger);
    assert.equal(Boolean(r.freeSpins), countSymbol(r.base.grid, 'ticket') >= 3);
    if (r.hold) {
      holds++;
      const all = [...r.hold.start, ...r.hold.respins.flatMap((x) => x.landed)];
      assert.equal(new Set(all.map((c) => c.reel * 3 + c.row)).size, all.length, 'two coins in one place');
      assert.equal(Boolean(r.hold.fullGrid), all.length === 15);
      if (all.length < 15) assert.equal(r.hold.respins.at(-1).left, 0);
    }
    if (r.freeSpins) {
      frees++;
      assert.equal(r.freeSpins.spins.length, r.freeSpins.awarded + r.freeSpins.spins.reduce((n, s) => n + s.extraSpins, 0));
      let multiplier = 1;
      for (const s of r.freeSpins.spins) {
        assert.equal(s.multiplier, multiplier);
        if (s.win > 0) multiplier = Math.min(tour.freeSpins.maxMultiplier, multiplier + 1);
      }
    }
  }
  assert.ok(holds > 100 && frees > 100, 'too few bonuses to have tested anything');
});

for (const game of GAMES) {
  test(`${game.id}: a trip along the board follows the rules`, () => {
    const { board } = game;
    const rng = seededRng(21);
    const pots = seedPots(game, 1000);
    const seen = new Set();
    let trips = 0, finished = 0;
    for (let i = 0; i < 150000; i++) {
      const r = playRound(game, 1000, pots, rng);
      assert.equal(Boolean(r.board), countSymbol(r.base.grid, 'dice') >= board.trigger);
      if (!r.board) continue;
      trips++;
      let at = 0, left = board.rolls, win = 0;
      for (const turn of r.board.turns) {
        assert.ok(left > 0 && at < board.places.length - 1, 'rolled after the trip was over');
        assert.ok(turn.die >= 1 && turn.die <= 6);
        at = Math.min(board.places.length - 1, at + turn.die);
        assert.equal(turn.stops[0].place, at);
        const place = board.places[at];
        assert.equal(turn.stops.length, place.kind === 'move' ? 2 : 1);
        if (place.kind === 'move') assert.equal(turn.stops[1].place, (at += place.by));
        left--;
        for (const stop of turn.stops) {
          const { kind, times, add } = board.places[stop.place];
          seen.add(kind);
          left += stop.rolls ?? 0;
          win += stop.win;
          assert.equal(stop.rolls, kind === 'rolls' ? add : undefined);
          if (kind === 'cash' || kind === 'finish') assert.equal(stop.win, times * 1000);
          else if (kind === 'freeSpins') assert.equal(stop.win, stop.freeSpins.win);
          else if (kind === 'jackpots') assert.equal(stop.win, stop.jackpot.amount);
          else if (kind === 'hold') {
            assert.equal(stop.win, stop.hold.win);
            assert.equal(stop.hold.start.length, board.places[stop.place].coins);
            const all = [...stop.hold.start, ...stop.hold.respins.flatMap((x) => x.landed)];
            assert.equal(new Set(all.map((c) => c.reel * game.rows + c.row)).size, all.length, 'two coins in one place');
          } else assert.equal(stop.win, 0);
        }
        assert.equal(turn.left, left);
      }
      assert.equal(r.board.finished, at === board.places.length - 1);
      assert.ok(r.board.finished || left === 0, 'the trip stopped early');
      assert.equal(r.board.win, win);
      if (r.board.finished) finished++;
    }
    assert.ok(trips > 500 && finished > 100, 'too few trips to have tested anything');
    assert.deepEqual([...seen].sort(), [...new Set(board.places.map((p) => p.kind))].filter((k) => k !== 'start').sort(), 'some places are never reached');
  });
}

test('practice rounds include the bonus and leave the jackpots alone', () => {
  const pots = seedPots(tour, 1000);
  for (const bonus of ['board', 'hold', 'freeSpins']) assert.ok(practiceRound(tour, 1000, pots, bonus, seededRng(2))[bonus]);
  assert.ok(practiceRound(classic, 100, {}, 'board', seededRng(2)).board);
  assert.throws(() => practiceRound(classic, 100, {}, 'hold', seededRng(2)));
  assert.deepEqual(pots, seedPots(tour, 1000));
});

test('jackpots grow with every bet, pay out whole, and start again', () => {
  const pots = seedPots(tour, 1000);
  assert.deepEqual(pots, { mini: 10000, minor: 30000, major: 150000, grand: 1000000 });
  const rng = seededRng(8);
  let paid = 0, spins = 0, won = 0;
  while (won < 200) {
    const r = playRound(tour, 1000, pots, rng);
    spins++;
    for (const { jackpot, amount } of jackpotsIn(r)) {
      won++;
      paid += amount - tour.jackpots.find((j) => j.id === jackpot).seed * 1000;
    }
  }
  // Every cent collected is either still in the pots or was paid to someone
  const waiting = tour.jackpots.reduce((sum, j) => sum + pots[j.id] - j.seed * 1000, 0);
  near(paid + waiting, spins * 1000 * tour.jackpots.reduce((s, j) => s + j.share, 0), 1, 'jackpot money');
});

test('staged near misses never change what is paid', () => {
  for (const game of GAMES) {
    const rng = seededRng(5), stage = seededRng(6);
    const pots = seedPots(game, 1000);
    let staged = 0, lost = 0;
    for (let i = 0; i < 20000; i++) {
      const real = playRound(game, 1000, pots, rng);
      const shown = stageNearMiss(game, real, stage);
      assert.equal(shown.win, real.win);
      if (real.win === 0) lost++;
      if (!shown.stagedNearMiss) {
        assert.equal(shown, real);
        continue;
      }
      staged++;
      assert.equal(real.win, 0);
      assert.deepEqual(shown.base.grid, gridAt(game.reels, shown.base.stops, game.rows));
      assert.deepEqual(evaluateLines(game, shown.base.grid, 1000), []);
      assert.equal(countSymbol(shown.base.grid, 'dice'), 0);
      const target = game.freeSpins ? 'ticket' : 'diamond';
      const wider = game.reels.map((strip, i) => [-1, 0, 1, 2, 3].map((k) => strip[(shown.base.stops[i] + k + strip.length) % strip.length]));
      assert.ok(wider.filter((column) => column.includes(target)).length >= 3, 'nothing was nearly missed');
    }
    near(staged / lost, 0.2, 0.02, `${game.id} staging rate`);
  }
});

test('a win smaller than the bet is recognised as a loss', () => {
  assert.equal(isSmallWin({ bet: 100, win: 50 }), true);
  assert.equal(isSmallWin({ bet: 100, win: 100 }), false);
  assert.equal(isSmallWin({ bet: 100, win: 0 }), false);
});

test('the casino keeps the books', () => {
  const casino = new Casino(GAMES, seededRng(3));
  assert.equal(casino.view('ann').balance, STARTING_BALANCE);
  let balance = STARTING_BALANCE, won = 0;
  for (let i = 0; i < 50; i++) {
    const { round, player } = casino.spin('ann', { game: 'grand-tour', bet: 500 });
    balance += round.win - 500;
    won += round.win;
    assert.equal(player.balance, balance);
  }
  const { spins, wagered, won: total } = casino.view('ann');
  assert.deepEqual([spins, wagered, total], [50, 25000, won]);
  assert.equal(casino.view('bob').balance, STARTING_BALANCE, 'players share a balance');
});

test('the casino refuses bets it should not take', () => {
  const casino = new Casino(GAMES, seededRng(3));
  const spin = (request) => () => casino.spin('ann', request);
  for (const bet of [0, -100, 0.5, 101, NaN, '100', undefined, 1e9]) assert.throws(spin({ game: 'classic', bet }), { code: 'bad-bet' });
  assert.throws(spin({ game: 'poker', bet: 100 }), { code: 'unknown-game' });
  assert.throws(() => casino.refill('ann'), { code: 'not-broke' });
  assert.equal(casino.has('ann'), false, 'a refused bet left a session behind');
  casino.spin('ann', { game: 'classic', bet: 100 });
  casino.state.sessions.ann.balance = 50;
  assert.throws(spin({ game: 'classic', bet: 100 }), { code: 'low-balance' });
  assert.equal(casino.view('ann').spins, 1);
  assert.equal(casino.refill('ann').balance, STARTING_BALANCE);
});

test('saved jackpots and balances survive a restart', () => {
  const before = new Casino(GAMES, seededRng(3));
  for (let i = 0; i < 20; i++) before.spin('ann', { game: 'grand-tour', bet: 100 });
  const after = new Casino(GAMES, seededRng(3), JSON.parse(JSON.stringify(before.state)));
  assert.deepEqual(after.view('ann'), before.view('ann'));
});
