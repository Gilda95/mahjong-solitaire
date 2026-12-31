import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { achievements, groups, upcoming } from '../js/data/achievements.js';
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
  stats: { classic: { played: 9, won: 7 }, timed: { played: 3, won: 2 } },
  daily: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((d) => [`2026-01-0${d}`, { stars: 1, bestTime: 1, onTime: d !== 4 }])),
}));
const service = await import('../js/services/achievements.js');
const storage = await import('../js/services/storage.js');

test('ogni obiettivo ha testi e un premio esistente', async () => {
  assert.equal(new Set(achievements.map((a) => a.id)).size, achievements.length);
  assert.equal(new Set(achievements.map((a) => a.reward)).size, achievements.length);
  for (const { id, reward, group } of achievements) {
    assert.ok(groups.includes(group), id);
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
    first: 1, levels5: 5, beginner10: 10, intermediate10: 1, hard10: 0, hardStars: 0,
    stars50: 7 * 3 + 6, stars100: 7 * 3 + 6, stars150: 7 * 3 + 6, beginnerStars: 6, allLevels: 7,
    timed1: 1, timed5: 5, halfTime: 0, timed10: 6, timedStars10: 0, timedBeginner: 6,
    daily1: 1, daily5: 5, streak7: 3, streak30: 3,
    allModes: 3, noAids: 0, noAids10: 0, wins50: 9,
  });
  assert.deepEqual(service.checkAchievements().map((a) => a.id), ['first', 'levels5', 'beginner10', 'timed1', 'timed5', 'daily1', 'daily5', 'allModes']);
  assert.deepEqual(service.checkAchievements(), []);
});

test('all\'inizio sono disponibili solo gli avatar Gatto e Cane', async () => {
  const avatars = JSON.parse(await readFile(new URL('../themes/avatars/avatars.json', import.meta.url), 'utf8'));
  const locked = [...achievements.map((a) => a.reward), ...upcoming];
  assert.equal(new Set(locked).size, locked.length);
  assert.deepEqual(avatars.map((a) => a.id).filter((id) => !locked.includes(`avatar/${id}`)), ['cat', 'dog']);
  assert.ok(upcoming.every((x) => avatars.some((a) => x === `avatar/${a.id}`)));
  assert.ok(service.lockOf(upcoming[0]).upcoming);
});

test('il premio si apre solo quando viene riscattato', () => {
  assert.equal(service.lockOf('ui/notte').id, 'beginner10');
  storage.claimAchievement('beginner10');
  storage.claimAchievement('allLevels'); // non raggiunto: non si può riscattare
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
  assert.deepEqual(storage.claimedAchievements(), []);
  assert.equal(storage.feats().noAids, 0);
  assert.ok(storage.importCode(code));
  assert.deepEqual([...storage.earnedAchievements()].sort(), ['allModes', 'beginner10', 'daily1', 'daily5', 'first', 'levels5', 'noAids', 'timed1', 'timed5']);
  assert.equal(storage.feats().noAids, 1);
  assert.deepEqual(storage.claimedAchievements(), ['beginner10']);
});

test('i premi ottenuti prima del riscatto manuale restano aperti', async () => {
  store.set('mahjong-solitaire/save', JSON.stringify({ version: 2, achievements: ['first', 'levels5'] }));
  const { claimedAchievements, unclaimedAchievements } = await import('../js/services/storage.js?precedente');
  assert.deepEqual(claimedAchievements(), ['first', 'levels5']);
  assert.deepEqual(unclaimedAchievements(), []);
});
