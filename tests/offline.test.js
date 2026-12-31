import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isPictureId } from '../js/core/profile.js';
import { VERSION } from '../js/version.js';
import { buildServiceWorker } from '../tools/build-sw.js';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('la copia offline comprende i file attuali (altrimenti: npm run offline)', async () => {
  assert.equal(await read('sw.js'), await buildServiceWorker());
});

test('versione uguale nel gioco e in package.json', async () => {
  assert.equal(VERSION, JSON.parse(await read('package.json')).version);
});

test('gli avatar sono completi', async () => {
  const avatars = JSON.parse(await read('themes/avatars/avatars.json'));
  assert.equal(new Set(avatars.map((a) => a.id)).size, avatars.length);
  assert.ok(avatars.every((a) => isPictureId(`avatar/${a.id}`) && a.label));
  await Promise.all(avatars.map((a) => read(`themes/avatars/${a.image}`)));
});

test('temi e collezioni sono completi', async () => {
  const index = JSON.parse(await read('themes/index.json'));
  const base = JSON.parse(await read(`themes/ui/${index.default.ui}.json`));
  for (const id of index.ui) {
    const theme = JSON.parse(await read(`themes/ui/${id}.json`));
    assert.equal(theme.id, id);
    assert.deepEqual(Object.keys(theme.vars).sort(), Object.keys(base.vars).sort());
  }
  for (const id of index.backgrounds) {
    const { id: own, image } = JSON.parse(await read(`themes/backgrounds/${id}.json`));
    assert.equal(own, id);
    if (image) await read(`themes/backgrounds/${image}`);
  }
  for (const id of index.tiles) {
    const { symbols, preview } = JSON.parse(await read(`themes/tiles/${id}/collection.json`));
    assert.ok(symbols.length >= 4);
    assert.equal(new Set(symbols.map((s) => s.id)).size, symbols.length);
    assert.equal(new Set(symbols.map((s) => s.label)).size, symbols.length);
    assert.ok(preview.every((x) => symbols.some((s) => s.id === x)));
    await Promise.all(symbols.map((s) => read(`themes/tiles/${id}/${s.image}`)));
  }
});
