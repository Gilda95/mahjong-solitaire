import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { achievements } from '../js/data/achievements.js';
import { tiers } from '../js/data/levels.js';
import it from '../js/i18n/it.js';

const store = new Map();
globalThis.localStorage = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, value),
  removeItem: (key) => store.delete(key),
};
const [beginner, intermediate] = tiers.map((tier) => tier.levels);
const records = (list, value) => Object.fromEntries(list.map((l) => [l.id, value]));
store.set('mahjong-solitaire/save', JSON.stringify({
  version: 2,
  settings: { uiTheme: 'ebano', background: 'waves' },
  profile: { name: 'A', picture: 'tile/cards/hearts-1' },
  levels: records([...beginner.slice(0, 6), intermediate[0]], { stars: 3, bestTime: 1e5 }),
  timed: records(beginner.slice(4, 10), { bestTime: 1e7 }),
  daily: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((d) => [`2026-01-0${d}`, { stars: 1, bestTime: 1, onTime: d !== 4 }])),
}));
const service = await import('../js/services/achievements.js');
const storage = await import('../js/services/storage.js');

test('ogni obiettivo ha testi e un premio esistente', async () => {
  assert.equal(new Set(achievements.map((a) => a.id)).size, achievements.length);
  assert.equal(new Set(achievements.map((a) => a.reward)).size, achievements.length);
  for (const { id, reward } of achievements) {
    assert.ok(it[`goal.${id}`] && it[`goal.${id}.reward`], id);
    const [kind, name] = reward.split('/');
    const file = {
      avatar: `avatars/${name}.svg`, ui: `ui/${name}.json`, tiles: `tiles/${name}/collection.json`, backgrounds: `backgrounds/${name}.json`,
    }[kind];
    await access(new URL(`../themes/${file}`, import.meta.url));
  }
});

test('i risultati già salvati valgono, contando una volta i livelli fatti in due modalità', () => {
  const value = Object.fromEntries(service.listAchievements().map((a) => [a.id, a.value]));
  assert.deepEqual(value, {
    first: 1, noAids: 0, halfTime: 0, beginner10: 10, stars50: 7 * 3 + 6, streak7: 3,
    intermediate10: 1, beginnerStars: 6, hard10: 0, allLevels: 7,
  });
  assert.deepEqual(service.checkAchievements().map((a) => a.id), ['first', 'beginner10']);
  assert.deepEqual(service.checkAchievements(), []);
});

test('i premi restano chiusi finché l\'obiettivo non è raggiunto', () => {
  assert.equal(service.lockOf('ui/notte'), undefined);
  assert.equal(service.lockOf('ui/petrolio'), undefined);
  assert.equal(service.lockOf('ui/ebano').id, 'allLevels');
  service.dropLockedChoices();
  assert.equal(storage.settings().uiTheme, null);
  assert.equal(storage.settings().background, null);
  assert.equal(storage.profile().picture, null);
});

test('azzerando si perdono gli obiettivi, importando si recuperano', () => {
  storage.recordFeat('noAids');
  service.checkAchievements();
  const code = storage.exportCode();
  storage.resetProgress();
  assert.deepEqual(storage.earnedAchievements(), []);
  assert.equal(storage.feats().noAids, 0);
  assert.ok(storage.importCode(code));
  assert.deepEqual([...storage.earnedAchievements()].sort(), ['beginner10', 'first', 'noAids']);
  assert.equal(storage.feats().noAids, 1);
});
