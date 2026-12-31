import test from 'node:test';
import assert from 'node:assert/strict';
import { tiers } from '../js/data/levels.js';

const [beginner, intermediate] = tiers.map((tier) => tier.levels);
const records = (list, value) => Object.fromEntries(list.map((l) => [l.id, value]));
const saved = JSON.stringify({
  version: 2,
  levels: records([beginner[0], beginner[1], beginner[2], intermediate[2]], { stars: 1, bestTime: 1 }),
  timed: records([beginner[0], beginner[5]], { bestTime: 1 }),
});
globalThis.localStorage = {
  getItem: (key) => (key === 'mahjong-solitaire/save' ? saved : null),
  setItem() {},
  removeItem() {},
};
const { isUnlocked, missingFor } = await import('../js/services/matches.js');
const open = (mode, list) => list.flatMap((l, i) => (isUnlocked(mode, l) ? [i + 1] : []));

test('a tempo un livello si sblocca con il precedente a tempo o con lo stesso in classica', () => {
  assert.deepEqual(open('timed', beginner), [1, 2, 3, 6, 7]);
  assert.deepEqual(open('timed', intermediate), [3]); // blocco ancora chiuso
});

test('i risultati a tempo non sbloccano i livelli in classica', () => {
  assert.deepEqual(open('classic', beginner), [1, 2, 3, 4]);
});

test('i blocchi a tempo si aprono solo con livelli completati a tempo', () => {
  assert.equal(missingFor('timed', tiers[1]), 8);
  assert.equal(missingFor('classic', tiers[1]), 7);
});
