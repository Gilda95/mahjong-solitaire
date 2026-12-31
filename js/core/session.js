// Crea una partita a partire dalla definizione di un livello.

import { layouts } from '../data/levels.js';
import { parseLayout } from './board.js';
import { createDeal } from './generator.js';
import { Game } from './game.js';

/**
 * Simboli logici del mazzo. È una costante del gioco, non del tema: così la
 * distribuzione non cambia mai al cambiare della collezione di tessere.
 */
export const SYMBOL_COUNT = 42;

/**
 * `available` = simboli offerti dalla collezione attiva. Se sono meno di 42
 * alcuni vengono riutilizzati: la soluzione resta valida, perché unire due
 * simboli non aumenta mai le tessere in attesa negli slot.
 */
export function createGame(level, available = SYMBOL_COUNT) {
  const tiles = parseLayout(layouts[level.layout]);
  const { seed, maxWaiting } = level;
  const deal = createDeal({ tiles, seed, maxWaiting, symbolCount: SYMBOL_COUNT });
  const faces = deal.faces.map(({ symbol }) => ({ symbol: symbol % available }));
  return new Game({ tiles, faces, seed, maxWaiting });
}
