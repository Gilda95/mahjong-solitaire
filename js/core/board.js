// Geometria del tabellone. Coordinate in mezze tessere: ogni tessera occupa
// 2x2 unità, così gli strati possono essere sfalsati di mezza tessera.

/**
 * Converte una disposizione testuale in posizioni {id, x, y, z}.
 * Ogni strato: { rows: ['.XX.', ...], dx?, dy? } con dx/dy in mezze tessere.
 */
export function parseLayout(layout) {
  const tiles = [];
  layout.layers.forEach((layer, z) => {
    layer.rows.forEach((row, r) => {
      [...row].forEach((cell, c) => {
        if (cell !== 'X') return;
        tiles.push({
          id: tiles.length,
          x: c * 2 + (layer.dx ?? 0),
          y: r * 2 + (layer.dy ?? 0),
          z,
        });
      });
    });
  });
  return tiles;
}

const overlaps = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;

/** Precalcola, per ogni tessera, chi la copre e chi le sta a sinistra/destra. */
export function buildGraph(tiles) {
  return tiles.map((t) => {
    const above = [];
    const left = [];
    const right = [];
    for (const o of tiles) {
      if (o.id === t.id) continue;
      if (o.z > t.z && overlaps(o, t)) above.push(o.id);
      if (o.z === t.z && Math.abs(o.y - t.y) < 2) {
        if (o.x === t.x - 2) left.push(o.id);
        if (o.x === t.x + 2) right.push(o.id);
      }
    }
    return { above, left, right };
  });
}

/** Libera = presente, non coperta e con almeno un lato lungo libero. */
export function isFree(graph, present, id) {
  if (!present[id]) return false;
  const on = (n) => present[n];
  const { above, left, right } = graph[id];
  return !above.some(on) && (!left.some(on) || !right.some(on));
}

export function freeTiles(graph, present) {
  const out = [];
  for (let id = 0; id < graph.length; id++) {
    if (isFree(graph, present, id)) out.push(id);
  }
  return out;
}

/** Elenca gli errori di una disposizione (lista vuota = valida). */
export function validateLayout(tiles, { maxCols = 8, maxRows = 8 } = {}) {
  const errors = [];
  if (!tiles.length || tiles.length % 2) errors.push('numero di tessere non pari');
  for (const t of tiles) {
    if (t.x < 0 || t.y < 0 || t.x + 2 > maxCols * 2 || t.y + 2 > maxRows * 2) {
      errors.push(`tessera ${t.id} fuori dai limiti`);
    }
    if (tiles.some((o) => o.id > t.id && o.z === t.z && overlaps(o, t))) {
      errors.push(`tessera ${t.id} sovrapposta sullo stesso strato`);
    }
    if (t.z > 0) {
      // Ognuno dei quattro quarti deve poggiare su una tessera sottostante.
      for (const [qx, qy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const px = t.x + qx;
        const py = t.y + qy;
        const held = tiles.some(
          (o) => o.z === t.z - 1 && px >= o.x && px < o.x + 2 && py >= o.y && py < o.y + 2,
        );
        if (!held) errors.push(`tessera ${t.id} non sostenuta`);
      }
    }
  }
  return errors;
}
