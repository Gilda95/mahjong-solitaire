// Misura la difficoltà dei livelli e sceglie un seed per quelli fuori bersaglio.
// Uso: npm run tune            solo misura
//      npm run tune -- --write aggiorna js/data/levels.js

import { readFile, writeFile } from 'node:fs/promises';
import { naiveWinRate } from '../js/core/difficulty.js';
import { createGame } from '../js/core/session.js';
import { levels } from '../js/data/levels.js';

const TOLERANCE = 0.025;
const ATTEMPTS = 400;
const FILE = new URL('../js/data/levels.js', import.meta.url);
const rate = (level, games) => naiveWinRate({ ...createGame(level), games });

let source = await readFile(FILE, 'utf8');
for (const level of levels) {
  const gapOf = (value) => Math.abs(value - level.target);
  let best = { seed: level.seed, value: rate(level, 300) };
  for (let n = 1; gapOf(best.value) > TOLERANCE && n <= ATTEMPTS; n++) {
    const seed = `${level.id}-${n}`;
    if (gapOf(rate({ ...level, seed }, 20)) > 0.12) continue;
    const value = rate({ ...level, seed }, 300);
    if (gapOf(value) < gapOf(best.value)) best = { seed, value };
  }
  console.log(level.id, level.name.padEnd(15), `${createGame(level).tiles.length}`.padStart(4),
    `voluta ${level.target.toFixed(2)} misurata ${best.value.toFixed(2)}`,
    best.seed === level.seed ? 'seed invariato' : `nuovo seed ${best.seed}`,
    gapOf(best.value) > TOLERANCE ? 'FUORI BERSAGLIO' : '');
  source = source.replace(`seed: '${level.seed}'`, `seed: '${best.seed}'`);
}
if (process.argv.includes('--write')) await writeFile(FILE, source);
