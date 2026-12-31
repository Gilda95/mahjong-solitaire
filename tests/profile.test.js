import test from 'node:test';
import assert from 'node:assert/strict';
import { NAME_MAX, cleanName, cleanProfile, isPictureId } from '../js/core/profile.js';

test('il nome viene ripulito e accorciato senza spezzare i caratteri', () => {
  assert.equal(cleanName('  Zoë \n\t Rossi '), 'Zoë Rossi');
  assert.equal(cleanName('a\u200B\u202Eb'), 'ab');
  assert.equal(cleanName('🀄'.repeat(30)), '🀄'.repeat(NAME_MAX));
  assert.equal(cleanName(undefined), '');
});

test('si accettano solo immagini del gioco', () => {
  for (const id of ['avatar/cat', 'tile/traditional/dragon-red']) assert.ok(isPictureId(id));
  for (const id of ['avatar/../x', 'https://a.b/c.png', 'tile/x', null, 3]) assert.ok(!isPictureId(id));
  assert.deepEqual(cleanProfile({ name: 7, picture: 'x' }), { name: '7', picture: null });
  assert.deepEqual(cleanProfile(undefined), { name: '', picture: null });
});
