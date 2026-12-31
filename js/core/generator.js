// Generazione di tabelloni risolvibili per costruzione: si simula una partita
// vinta su tabellone "muto" e si assegnano i simboli lungo quella sequenza,
// senza mai tenere in attesa negli slot più di `maxWaiting` tessere.
//
// Una "faccia" logica è { symbol, variant }: symbol decide l'abbinamento,
// variant (0-3) serve solo alla grafica (es. i quattro fiori diversi).

import { buildGraph, freeTiles } from './board.js';
import { createRng } from './rng.js';

/** Ordine casuale in cui le tessere presenti possono essere raccolte. */
function randomRemovalOrder(graph, present, rng) {
  const left = [...present];
  const order = [];
  for (let free = freeTiles(graph, left); free.length; free = freeTiles(graph, left)) {
    const id = rng.pick(free);
    left[id] = false;
    order.push(id);
  }
  return order;
}

/**
 * Simboli lungo la sequenza. `open` = simboli già in attesa negli slot,
 * `pairs` = simboli delle coppie ancora interamente sul tabellone.
 */
function symbolSequence(length, open, pairs, maxWaiting, rng) {
  const waiting = [...open];
  const todo = [...pairs];
  const seq = [];
  while (seq.length < length) {
    const openable = todo.findIndex((s) => !waiting.includes(s));
    const canOpen = openable >= 0 && waiting.length < maxWaiting;
    if (canOpen && (waiting.length === 0 || rng.next() < 0.6)) {
      const [s] = todo.splice(openable, 1);
      waiting.push(s);
      seq.push(s);
    } else {
      seq.push(...waiting.splice(rng.int(waiting.length), 1));
    }
  }
  return seq;
}

/** Quattro copie per simbolo, come nel mazzo reale; due per l'eventuale resto. */
function choosePairs(pairCount, symbolCount, rng) {
  const pairs = [];
  while (pairs.length < pairCount) {
    for (const s of rng.shuffle([...Array(symbolCount).keys()])) {
      pairs.push(s, s);
      if (pairs.length >= pairCount) break;
    }
  }
  return rng.shuffle(pairs.slice(0, pairCount));
}

/** Restituisce { faces, solution }: faces[id] e una sequenza vincente. */
export function createDeal({ tiles, seed, symbolCount, maxWaiting = 1 }) {
  const rng = createRng(seed);
  const graph = buildGraph(tiles);
  const solution = randomRemovalOrder(graph, tiles.map(() => true), rng);
  const pairs = choosePairs(tiles.length / 2, symbolCount, rng);
  const seq = symbolSequence(tiles.length, [], pairs, maxWaiting, rng);
  const faces = [];
  const copies = new Map();
  solution.forEach((id, i) => {
    const symbol = seq[i];
    const n = copies.get(symbol) ?? 0;
    copies.set(symbol, n + 1);
    faces[id] = { symbol, variant: n % 4 };
  });
  return { faces, solution };
}

/**
 * Ridistribuisce le facce delle tessere presenti, tenendo conto di quelle
 * negli slot: il risultato è sempre risolvibile (slot occupati <= 3).
 */
export function reshuffle({ graph, present, faces, trayIds, maxWaiting, seed }) {
  const rng = createRng(seed);
  const solution = randomRemovalOrder(graph, present, rng);
  const pool = new Map();
  for (const id of solution) {
    const { symbol } = faces[id];
    if (!pool.has(symbol)) pool.set(symbol, []);
    pool.get(symbol).push(faces[id]);
  }
  const open = trayIds.map((id) => faces[id].symbol);
  const pairs = [];
  for (const [symbol, list] of pool) {
    const free = list.length - (open.includes(symbol) ? 1 : 0);
    for (let i = 0; i < free / 2; i++) pairs.push(symbol);
  }
  const seq = symbolSequence(solution.length, open, rng.shuffle(pairs), maxWaiting, rng);
  const next = [...faces];
  solution.forEach((id, i) => {
    next[id] = pool.get(seq[i]).pop();
  });
  return { faces: next, solution };
}
