// Una "sfida" (match) descrive cosa si gioca e in quale modalità:
//   key      identifica il salvataggio: c01, t-c01, d-2027-01-05
//   mode     'classic' | 'timed' | 'daily'
//   id       chiave del risultato (livello o data)
//   level    definizione per createGame
//   title    testo mostrato
//   limitMs  solo a tempo

import { DAILY_HISTORY, dailyLevel } from '../core/daily.js';
import { addDays, dateKey, formatDate, isDateKey } from '../core/dates.js';
import { tilesOf } from '../core/session.js';
import { starsForTime } from '../core/scoring.js';
import { timeLimitMs } from '../core/timing.js';
import { levels } from '../data/levels.js';
import { t } from '../i18n/index.js';
import {
  dailyRecord, lastGame, lastMode, levelRecord, timedRecord,
} from './storage.js';

const byId = (id) => levels.find((l) => l.id === id);
export const levelNumber = (level) => levels.indexOf(level) + 1;
const levelTitle = (level) => t('levels.name', { n: levelNumber(level) });

export const recordOf = (mode, level) => (mode === 'timed' ? timedRecord : levelRecord)(level.id);

/**
 * Ogni modalità ha la propria progressione: sono giocabili il primo livello,
 * quelli completati e il successivo.
 */
export function isUnlocked(mode, level) {
  const i = levels.indexOf(level);
  return i === 0 || Boolean(recordOf(mode, level) || recordOf(mode, levels[i - 1]));
}

/** Primo livello disponibile ancora da completare nella modalità. */
export const currentLevel = (mode) => levels.find((l) => !recordOf(mode, l) && isUnlocked(mode, l));

export const limitOf = (level) => (
  timeLimitMs(level.size ?? tilesOf(level).length, level.target));

/** Stelle ottenute (0 = da completare); a tempo derivano dal miglior tempo. */
export function starsOf(mode, level) {
  const record = recordOf(mode, level);
  if (!record) return 0;
  return mode === 'timed' ? starsForTime(record.bestTime, limitOf(level)) : record.stars;
}

export function levelMatch(mode, level) {
  const match = { key: level.id, mode, id: level.id, level, title: levelTitle(level) };
  return mode === 'timed'
    ? { ...match, key: `t-${level.id}`, limitMs: limitOf(level) }
    : match;
}

export const isDailyPlayable = (date, today = dateKey()) => (
  date <= today && date >= addDays(today, -DAILY_HISTORY));

export const dailyMatch = (date) => ({
  key: `d-${date}`,
  mode: 'daily',
  id: date,
  level: dailyLevel(date),
  title: formatDate(date),
});

/** Livello successivo nella stessa modalità, se è giocabile. */
export function nextMatch({ mode, level }) {
  const next = levels[levels.indexOf(level) + 1];
  return mode !== 'daily' && next && isUnlocked(mode, next) ? levelMatch(mode, next) : undefined;
}

function matchFromKey(key) {
  if (!key) return undefined;
  if (key.startsWith('d-')) {
    const date = key.slice(2);
    return isDateKey(date) && isDailyPlayable(date) ? dailyMatch(date) : undefined;
  }
  const timed = key.startsWith('t-');
  const level = byId(timed ? key.slice(2) : key);
  return level && levelMatch(timed ? 'timed' : 'classic', level);
}

/** Partita interrotta più di recente, se esiste. */
export const interruptedMatch = () => matchFromKey(lastGame());

/** Prossima partita, a partire dalla modalità usata per ultima. */
export function suggestedMatch() {
  const mode = lastMode();
  const today = dateKey();
  if (mode === 'daily' && !dailyRecord(today)) return dailyMatch(today);
  const timed = mode === 'timed' && currentLevel('timed');
  if (timed) return levelMatch('timed', timed);
  const classic = currentLevel('classic');
  return classic && levelMatch('classic', classic);
}
