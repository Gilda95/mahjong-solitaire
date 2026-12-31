// Crea tabelloni senza una forma predefinita: quanti livelli si vogliono.
// Le tessere crescono a caso attorno al centro, a coppie speculari, e ogni
// strato poggia interamente su quello sottostante. Stesso seed, stesso esito:
// non modificarlo, cambierebbero i livelli già pubblicati.

import { createRng } from './rng.js';

const MAX = 14; // ultima coordinata valida in mezze tessere (8 tessere)
const MAX_LAYERS = 5;

/** Una tessera e la sua speculare (sinistra/destra, o alto/basso sull'asse). */
function mirrored(x, y) {
  if (x !== MAX / 2) return [[x, y], [MAX - x, y]];
  return y === MAX / 2 ? null : [[x, y], [x, MAX - y]];
}

function layerUnits(dx, dy, supports) {
  const units = [];
  for (let y = dy; y <= MAX; y += 2) {
    for (let x = dx; x <= MAX / 2; x += 2) {
      const unit = mirrored(x, y);
      const duplicate = x === MAX / 2 && y > MAX / 2;
      if (unit && !duplicate && unit.every(([ux, uy]) => supports(ux, uy))) units.push(unit);
    }
  }
  return units;
}

const near = (a, b) => a.some(([ax, ay]) => b.some(([bx, by]) => (
  Math.abs(ax - bx) + Math.abs(ay - by) === 2)));
const distance = (unit) => Math.min(...unit.map(([x, y]) => (
  Math.abs(x - MAX / 2) + Math.abs(y - MAX / 2))));

/** Sceglie coppie contigue partendo dal centro, fino a `quota` tessere. */
function grow(units, quota, rng) {
  const left = [...units];
  const chosen = [];
  while (left.length && chosen.length * 2 < quota) {
    let options = left.filter((u) => chosen.some((c) => near(c, u)));
    if (!options.length) {
      const closest = Math.min(...left.map(distance));
      options = left.filter((u) => distance(u) <= closest + 2);
    }
    const unit = rng.pick(options);
    left.splice(left.indexOf(unit), 1);
    chosen.push(unit);
  }
  return chosen;
}

function attempt(size, rng) {
  const tiles = [];
  let below = null;
  for (let z = 0; z < MAX_LAYERS && tiles.length < size; z++) {
    const [dx, dy] = z ? [rng.int(2), rng.int(2)] : [0, 0];
    const covered = below;
    const supports = (x, y) => !covered || [[0, 0], [1, 0], [0, 1], [1, 1]]
      .every(([qx, qy]) => covered.has(`${x + qx},${y + qy}`));
    const missing = size - tiles.length;
    const share = z ? 0.55 + rng.next() * 0.2 : 0.42 + rng.next() * 0.08;
    const quota = z === MAX_LAYERS - 1 ? missing : Math.min(missing, Math.max(4, missing * share));
    below = new Set();
    for (const unit of grow(layerUnits(dx, dy, supports), quota, rng)) {
      for (const [x, y] of unit) {
        tiles.push({ id: tiles.length, x, y, z });
        for (const [qx, qy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) below.add(`${x + qx},${y + qy}`);
      }
    }
  }
  return tiles.length === size ? tiles : null;
}

/** Tabellone di `size` tessere (numero pari, al massimo 144). */
export function generateTiles(seed, size) {
  for (let i = 0; ; i++) {
    const tiles = attempt(size, createRng(`layout/${seed}/${i}`));
    if (tiles) return tiles;
    if (i > 500) throw new Error(`Tabellone impossibile: ${seed}, ${size} tessere`);
  }
}
