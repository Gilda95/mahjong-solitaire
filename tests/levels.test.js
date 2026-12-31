import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLayout } from '../js/core/board.js';
import { naiveWinRate } from '../js/core/difficulty.js';
import { generateTiles } from '../js/core/layoutGenerator.js';
import { createRng } from '../js/core/rng.js';
import { SYMBOL_COUNT, createGame, newDealSeed, tilesOf } from '../js/core/session.js';
import { levels, tiers } from '../js/data/levels.js';

test('almeno 20 livelli, con id e tabelloni tutti diversi', () => {
  assert.ok(levels.length >= 20);
  assert.equal(new Set(levels.map((l) => l.id)).size, levels.length);
  assert.equal(new Set(levels.map((l) => JSON.stringify(tilesOf(l)))).size, levels.length);
});

test('300 tabelloni generati: validi, del numero richiesto e tutti diversi', () => {
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const size = 48 + 2 * (i % 49);
    const tiles = generateTiles(`prova-${i}`, size);
    assert.equal(tiles.length, size);
    assert.deepEqual(validateLayout(tiles), [], `${i}`);
    seen.add(JSON.stringify(tiles));
  }
  assert.equal(seen.size, 300);
});

test('ogni blocco ha difficoltà omogenea, in leggera crescita, e non si sovrappone', () => {
  const mean = (list) => list.reduce((a, b) => a + b) / list.length;
  const rates = tiers.map((tier) => tier.levels.map((l) => {
    const rate = naiveWinRate({ ...createGame(l), games: 120 });
    assert.ok(Math.abs(rate - l.target) < 0.12, `${l.id}: ${rate}`);
    return rate;
  }));
  rates.forEach((list, i) => {
    assert.ok(mean(list.slice(0, 8)) > mean(list.slice(-8)), tiers[i].id);
    if (i) assert.ok(mean(rates[i - 1]) > mean(list) + 0.2);
  });
});

test('una nuova distribuzione è diversa, valida e di difficoltà simile', () => {
  for (const level of [levels[0], levels[30], levels[74]]) {
    const seed = newDealSeed(level, 'prova');
    const game = createGame({ ...level, seed });
    assert.notDeepEqual(game.faces, createGame(level).faces);
    assert.notEqual(game.solve(50000).status, 'unsolvable');
    const rate = naiveWinRate({ ...game, games: 200 });
    assert.ok(Math.abs(rate - level.target) < 0.35, `${level.id}: ${rate}`);
  }
});

test('una partita salvata e ripresa continua in modo identico', () => {
  const rng = createRng('ripresa');
  for (const level of levels) {
    const game = createGame(level);
    for (let i = 0; i < 25 && game.status === 'playing'; i++) {
      game.pick(rng.pick(game.freeTiles()));
      if (i === 3) game.shuffle();
      if (i === 6) game.undo();
    }
    const copy = createGame(level);
    assert.equal(copy.restore(JSON.parse(JSON.stringify(game)), SYMBOL_COUNT), true);
    assert.deepEqual(copy.toJSON(), game.toJSON());
    assert.deepEqual(copy.freeTiles(), game.freeTiles());
    while (game.canUndo) assert.equal(copy.undo(), game.undo());
    assert.deepEqual(copy.toJSON(), game.toJSON());
    assert.ok(copy.present.every(Boolean));
  }
});

test('un salvataggio incompatibile viene rifiutato', () => {
  const other = JSON.parse(JSON.stringify(createGame(levels[1])));
  for (const bad of [{}, other, { ...other, faces: 'x' }]) {
    const game = createGame(levels[0]);
    assert.equal(game.restore(bad, SYMBOL_COUNT), false);
    assert.ok(game.present.every(Boolean));
  }
});

test('ogni forma rispetta i limiti di dimensione e sostegno', () => {
  for (const level of levels) assert.deepEqual(validateLayout(createGame(level).tiles), [], level.id);
});
