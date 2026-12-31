// Calcola la dimensione delle tessere che fa entrare il tabellone nell'area.

export const RATIO = 1.25; // altezza / larghezza
export const DEPTH = 0.1; // spessore di uno strato / larghezza
const MAX_WIDTH = 72;

export function fitBoard(tiles, areaWidth, areaHeight) {
  // Estensione in larghezze di tessera; ogni strato si sposta in alto a sinistra.
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const place = (t) => ({
    x: t.x / 2 - t.z * DEPTH,
    y: (t.y / 2) * RATIO - t.z * DEPTH,
  });
  for (const t of tiles) {
    const { x, y } = place(t);
    box.x0 = Math.min(box.x0, x);
    box.y0 = Math.min(box.y0, y);
    box.x1 = Math.max(box.x1, x + 1 + DEPTH);
    box.y1 = Math.max(box.y1, y + RATIO + DEPTH);
  }
  const cols = box.x1 - box.x0;
  const rows = box.y1 - box.y0;
  const width = Math.min(MAX_WIDTH, areaWidth / cols, areaHeight / rows);
  const left = (areaWidth - cols * width) / 2 - box.x0 * width;
  const top = (areaHeight - rows * width) / 2 - box.y0 * width;
  return {
    width,
    position(t) {
      const { x, y } = place(t);
      return { x: left + x * width, y: top + y * width };
    },
  };
}
