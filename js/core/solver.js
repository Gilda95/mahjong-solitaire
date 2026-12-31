// Cerca una sequenza vincente da una posizione qualsiasi.
// Il contenuto degli slot dipende solo dalle tessere raccolte, quindi una
// posizione già esplorata è identificata dall'insieme delle tessere rimaste.

import { freeTiles } from './board.js';

/**
 * @returns {{status: 'solved'|'unsolvable'|'unknown', moves: number[]}}
 * 'unknown' = budget esaurito senza risposta certa.
 */
export function solve({ graph, faces, present, traySymbols, slots = 4, budget = 4000 }) {
  const left = present.map(Boolean);
  const waiting = new Set(traySymbols);
  const remaining = new Map();
  let count = 0;
  left.forEach((on, id) => {
    if (!on) return;
    count++;
    const { symbol } = faces[id];
    remaining.set(symbol, (remaining.get(symbol) ?? 0) + 1);
  });
  const seen = new Set();
  const moves = [];
  let nodes = 0;
  let exhausted = false;

  const toggle = (id, on) => {
    const { symbol } = faces[id];
    left[id] = on;
    count += on ? 1 : -1;
    remaining.set(symbol, remaining.get(symbol) + (on ? 1 : -1));
    if (waiting.has(symbol)) waiting.delete(symbol);
    else waiting.add(symbol);
  };

  const candidates = () => {
    const free = freeTiles(graph, left);
    const freeBySymbol = new Map();
    for (const id of free) {
      const { symbol } = faces[id];
      freeBySymbol.set(symbol, (freeBySymbol.get(symbol) ?? 0) + 1);
    }
    const scored = [];
    for (const id of free) {
      const { symbol } = faces[id];
      const all = freeBySymbol.get(symbol) === remaining.get(symbol);
      if (waiting.has(symbol)) {
        if (all) return [id]; // chiude una coppia senza alternative da valutare
        scored.push([0, id]);
      } else if (waiting.size < slots - 1) {
        const pair = freeBySymbol.get(symbol) >= 2;
        if (pair && all) return [id];
        scored.push([pair ? 1 : 2, id]);
      }
    }
    return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((s) => s[1]);
  };

  const visit = () => {
    if (count === 0) return waiting.size === 0;
    if (nodes++ >= budget) {
      exhausted = true;
      return false;
    }
    const key = left.map((on) => (on ? '1' : '0')).join('');
    if (seen.has(key)) return false;
    seen.add(key);
    for (const id of candidates()) {
      toggle(id, false);
      moves.push(id);
      if (visit()) return true;
      moves.pop();
      toggle(id, true);
      if (exhausted) return false;
    }
    return false;
  };

  if (visit()) return { status: 'solved', moves };
  return { status: exhausted ? 'unknown' : 'unsolvable', moves: [] };
}
