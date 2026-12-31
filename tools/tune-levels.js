// Misura la difficoltà dei livelli e sceglie un seed per quelli fuori bersaglio.
// Uso: npm run tune            solo misura
//      npm run tune -- --write            aggiorna js/data/levels.js
//      npm run tune -- --add 10 --tier hard --write   aggiunge 10 livelli
//      (blocchi: beginner, intermediate, hard)

import { readFile, writeFile } from 'node:fs/promises';
import { naiveWinRate } from '../js/core/difficulty.js';
import { createGame } from '../js/core/session.js';
import { levels, tiers } from '../js/data/levels.js';

const TOLERANCE = 0.025;
const ATTEMPTS = 400;
const FILE = new URL('../js/data/levels.js', import.meta.url);
const rate = (level, games) => naiveWinRate({ ...createGame(level), games });

let source = await readFile(FILE, 'utf8');

const option = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};

/** I livelli aggiunti restano nella parte più impegnativa del loro blocco. */
function newLevel(tier, number, step) {
  const at = ([first, last]) => first + (last - first) * (0.7 + 0.3 * step);
  const size = 2 * Math.round(at(tier.size) / 2);
  const easy = tier === tiers[0];
  return {
    id: `c${number}`,
    size,
    seed: `c${number}-0`,
    distinct: easy ? Math.round(size / 4) : 42,
    maxWaiting: tiers.indexOf(tier) + 1,
    target: Number(at(tier.target).toFixed(2)),
  };
}

const count = Number(option('add') ?? 0);
if (count) {
  const tier = tiers.find((x) => x.id === option('tier'));
  if (!tier) throw new Error('Indicare --tier beginner, intermediate o hard');
  const last = Math.max(...levels.map((l) => Number(l.id.slice(1))));
  const lines = Array.from({ length: count }, (_, i) => {
    const l = newLevel(tier, last + 1 + i, count > 1 ? i / (count - 1) : 1);
    levels.push(l);
    return `      { id: '${l.id}', size: ${l.size}, seed: '${l.seed}', distinct: ${l.distinct}, maxWaiting: ${l.maxWaiting}, target: ${l.target.toFixed(2)} },\n`;
  });
  const end = `    ], // fine ${tier.id}`;
  source = source.replace(end, lines.join('') + end);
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
