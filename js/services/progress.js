// Progressione dei livelli classici, ricavata dai risultati salvati.

import { levels } from '../data/levels.js';
import { lastGame, levelRecord } from './storage.js';

export const levelNumber = (level) => levels.indexOf(level) + 1;
export const nextLevel = (level) => levels[levels.indexOf(level) + 1];

/** Giocabile se è il primo, se è già completato o se lo è il precedente. */
export function isUnlocked(level) {
  const i = levels.indexOf(level);
  return i === 0 || Boolean(levelRecord(level.id) || levelRecord(levels[i - 1].id));
}

/** Primo livello sbloccato ancora da completare, se esiste. */
export const currentLevel = () => levels.find((l) => !levelRecord(l.id) && isUnlocked(l));

/** Livello della partita interrotta più di recente, se esiste. */
export const interruptedLevel = () => levels.find((l) => l.id === lastGame());
