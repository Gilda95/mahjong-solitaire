// Crea una partita a partire dalla definizione di un livello.

import { layouts } from '../data/layouts.js';
import { parseLayout } from './board.js';
import { naiveWinRate } from './difficulty.js';
import { createDeal } from './generator.js';
import { generateTiles } from './layoutGenerator.js';
import { Game } from './game.js';

/**
 * Simboli logici del mazzo. È una costante del gioco, non del tema: così la
 * distribuzione non cambia mai al cambiare della collezione di tessere.
 */
export const SYMBOL_COUNT = 42;

/** Posizioni delle tessere: forma disegnata a mano oppure generata. */
export function tilesOf({ id, layout, size }) {
  return layout ? parseLayout(layouts[layout]) : generateTiles(id, size);
}

/**
 * `available` = simboli offerti dalla collezione attiva. Se sono meno di 42
 * alcuni vengono riutilizzati: la soluzione resta valida, perché unire due
 * simboli non aumenta mai le tessere in attesa negli slot.
 */
export function createGame(level, available = SYMBOL_COUNT) {
  const tiles = tilesOf(level);
  const { seed, distinct, maxWaiting } = level;
  const deal = createDeal({ tiles, seed, distinct, maxWaiting, symbolCount: SYMBOL_COUNT });
  const faces = deal.faces.map(({ symbol }) => ({ symbol: symbol % available }));
  return new Game({ tiles, faces, seed, maxWaiting });
}

/**
 * Seed per una nuova distribuzione di difficoltà vicina a quella del livello.
 * `salt` deve cambiare a ogni richiesta (es. l'ora corrente).
 */
export function newDealSeed(level, salt, attempts = 12) {
  let best = null;
  for (let i = 0; i < attempts; i++) {
    const seed = `${level.id}/${salt}/${i}`;
    const { tiles, faces } = createGame({ ...level, seed });
    const gap = Math.abs(naiveWinRate({ tiles, faces, games: 20 }) - level.target);
    if (!best || gap < best.gap) best = { seed, gap };
    if (gap < 0.08) break;
  }
  return best.seed;
}
