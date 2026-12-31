// Misura la difficoltà dei livelli e sceglie un seed per quelli fuori bersaglio.
// Uso: npm run tune            solo misura
//      npm run tune -- --write            aggiorna js/data/levels.js
//      npm run tune -- --add 20 --write   aggiunge 20 tabelloni generati

import { readFile, writeFile } from 'node:fs/promises';
import { naiveWinRate } from '../js/core/difficulty.js';
import { createGame } from '../js/core/session.js';
import { levels } from '../js/data/levels.js';

const TOLERANCE = 0.025;
const ATTEMPTS = 400;
const FILE = new URL('../js/data/levels.js', import.meta.url);
const rate = (level, games) => naiveWinRate({ ...createGame(level), games });

let source = await readFile(FILE, 'utf8');

/** Dopo i primi 20 la difficoltà va a onde di 10 livelli, sempre un po' più alte. */
function newLevel(n) {
  const wave = Math.floor((n - 21) / 10);
  const step = ((n - 21) % 10) / 9;
  const target = Math.max(0.08, 0.5 - 0.04 * wave - step * 0.32);
  const size = Math.min(144, 2 * Math.round(44 + 2 * wave + step * 24));
  const id = `c${String(n).padStart(2, '0')}`;
  return { id, size, seed: `${id}-0`, distinct: 42, maxWaiting: 3, target: Number(target.toFixed(2)) };
}

const added = Number(process.argv[process.argv.indexOf('--add') + 1]);
if (process.argv.includes('--add') && added > 0) {
  const lines = Array.from({ length: added }, () => {
    const l = newLevel(levels.length + 1);
    levels.push(l);
    return `  { id: '${l.id}', size: ${l.size}, seed: '${l.seed}', distinct: ${l.distinct}, maxWaiting: ${l.maxWaiting}, target: ${l.target.toFixed(2)} },\n`;
  });
  source = source.replace(/\];\s*$/, `${lines.join('')}];\n`);
}

for (const level of levels) {
  const gapOf = (value) => Math.abs(value - level.target);
  let best = { seed: level.seed, value: rate(level, 300) };
  for (let n = 1; gapOf(best.value) > TOLERANCE && n <= ATTEMPTS; n++) {
    const seed = `${level.id}-${n}`;
    if (gapOf(rate({ ...level, seed }, 20)) > 0.12) continue;
    const value = rate({ ...level, seed }, 300);
    if (gapOf(value) < gapOf(best.value)) best = { seed, value };
  }
  console.log(level.id, `${createGame(level).tiles.length}`.padStart(4),
    `voluta ${level.target.toFixed(2)} misurata ${best.value.toFixed(2)}`,
    best.seed === level.seed ? 'seed invariato' : `nuovo seed ${best.seed}`,
    gapOf(best.value) > TOLERANCE ? 'FUORI BERSAGLIO' : '');
  source = source.replace(`seed: '${level.seed}'`, `seed: '${best.seed}'`);
}
if (process.argv.includes('--write')) await writeFile(FILE, source);
