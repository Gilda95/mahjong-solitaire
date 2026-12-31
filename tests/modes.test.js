import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { dailyLevel, streaks } from '../js/core/daily.js';
import { addDays, dateKey, isDateKey, weekday } from '../js/core/dates.js';
import { naiveWinRate } from '../js/core/difficulty.js';
import { createGame } from '../js/core/session.js';
import { starsForTime } from '../js/core/scoring.js';
import { penaltyMs, timeLimitMs } from '../js/core/timing.js';
import { levels } from '../js/data/levels.js';

const dates = Array.from({ length: 60 }, (_, i) => addDays('2027-01-01', i));

test('date: mesi, anni bisestili, ora legale e giorno della settimana', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-03-29', -2), '2027-03-27');
  assert.equal(weekday('2027-01-04'), 0);
  assert.equal(weekday('2027-01-03'), 6);
  assert.equal(dateKey(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
  assert.equal(isDateKey('2027-02-30'), false);
});

// Se questo test fallisce, le sfide già pubblicate sono cambiate: non
// aggiornare il valore atteso, ma aggiungere un'epoca in data/daily.js.
test('le sfide giornaliere pubblicate non cambiano', () => {
  const all = dates.map((d) => createGame(dailyLevel(d)).faces.map((f) => f.symbol));
  const hash = createHash('sha256').update(JSON.stringify(all)).digest('hex').slice(0, 16);
  assert.equal(hash, 'c9245d0ded1aedcd');
});

test('60 sfide: risolvibili, varie, più difficili verso la domenica', () => {
  const byDay = Array.from({ length: 7 }, () => []);
  dates.forEach((date, i) => {
    const level = dailyLevel(date);
    const game = createGame(level);
    assert.notEqual(game.solve(20000).status, 'unsolvable', date);
    byDay[weekday(date)].push(naiveWinRate({ ...game, games: 40 }));
    if (i) assert.notEqual(game.seed, dailyLevel(dates[i - 1]).seed);
  });
  const mean = (list) => list.reduce((a, b) => a + b) / list.length;
  assert.ok(mean(byDay[0]) > mean(byDay[6]) + 0.25);
  assert.ok(new Set(dates.map((d) => dailyLevel(d).layout)).size > 12);
});

test('giorni consecutivi', () => {
  const on = (...list) => Object.fromEntries(list.map((d) => [d, { onTime: true }]));
  const r = on('2027-01-01', '2027-01-02', '2027-01-03', '2027-01-05', '2027-01-06');
  assert.deepEqual(streaks(r, '2027-01-06'), { current: 2, longest: 3 });
  assert.deepEqual(streaks(r, '2027-01-07'), { current: 2, longest: 3 });
  assert.deepEqual(streaks(r, '2027-01-08'), { current: 0, longest: 3 });
  r['2027-01-04'] = { onTime: false }; // recuperata: non unisce le due serie
  assert.deepEqual(streaks(r, '2027-01-06'), { current: 2, longest: 3 });
  assert.deepEqual(streaks({}, '2027-01-06'), { current: 0, longest: 0 });
});

test('tempo concesso proporzionato e penalità', () => {
  const limits = levels.map((l) => timeLimitMs(createGame(l).tiles.length, l.target));
  assert.equal(limits[0], 120000);
  assert.ok(limits.at(-1) > 500000 && limits.at(-1) < 600000);
  assert.equal(penaltyMs({ undos: 2, hints: 1, shuffles: 1, moves: 9 }), 40000);
});

test('stelle a tempo: soglie al 60% e all\'80% del tempo concesso', () => {
  assert.equal(starsForTime(60000, 100000), 3);
  assert.equal(starsForTime(60001, 100000), 2);
  assert.equal(starsForTime(80000, 100000), 2);
  assert.equal(starsForTime(80001, 100000), 1);
});
