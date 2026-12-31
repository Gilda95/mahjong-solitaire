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
import { levels, tiers } from '../data/levels.js';
import { t } from '../i18n/index.js';
import {
  dailyRecord, lastGame, lastMode, lastTier, levelRecord, timedRecord,
} from './storage.js';

const byId = (id) => levels.find((l) => l.id === id);
export const tierOf = (level) => tiers.find((tier) => tier.levels.includes(level));
/** Posizione del livello nel suo blocco, da 1. */
export const levelNumber = (level) => tierOf(level).levels.indexOf(level) + 1;
export const levelTitle = (level) => t('levels.name', {
  tier: t(`tier.${tierOf(level).id}`), n: levelNumber(level),
});

export const recordOf = (mode, level) => (mode === 'timed' ? timedRecord : levelRecord)(level.id);

export const completedIn = (mode, tier) => tier.levels.filter((l) => recordOf(mode, l)).length;

/** Livelli del blocco precedente ancora da completare per aprire questo. */
export function missingFor(mode, tier) {
  const previous = tiers[tiers.indexOf(tier) - 1];
  return previous ? Math.max(0, tier.unlockAfter - completedIn(mode, previous)) : 0;
}

/**
 * Ogni modalità ha la propria progressione. Un livello è giocabile se è già
 * completato, oppure se il suo blocco è aperto ed è il primo o il precedente è
 * completato.
 */
export function isUnlocked(mode, level) {
  if (recordOf(mode, level)) return true;
  const tier = tierOf(level);
  if (missingFor(mode, tier)) return false;
  const i = tier.levels.indexOf(level);
  return i === 0 || Boolean(recordOf(mode, tier.levels[i - 1]));
}

/** Primo livello del blocco disponibile e ancora da completare. */
export const currentLevel = (mode, tier) => (
  tier.levels.find((l) => !recordOf(mode, l) && isUnlocked(mode, l)));

/** Blocco usato per ultimo nella modalità. */
export const preferredTier = (mode) => tiers.find((tier) => tier.id === lastTier(mode)) ?? tiers[0];

/** Prossimo livello: nel blocco usato per ultimo, altrimenti negli altri. */
function nextToPlay(mode) {
  const level = currentLevel(mode, preferredTier(mode));
  return level ?? tiers.map((tier) => currentLevel(mode, tier)).find(Boolean);
}

export const limitOf = (level) => (
  timeLimitMs(level.size ?? tilesOf(level).length, level.target));

/** Stelle ottenute (0 = da completare); a tempo derivano dal miglior tempo. */
export function starsOf(mode, level) {
  const record = recordOf(mode, level);
  if (!record) return 0;
  return mode === 'timed' ? starsForTime(record.bestTime, limitOf(level)) : record.stars;
}

export function levelMatch(mode, level) {
  const match = {
    key: level.id, mode, id: level.id, level, tier: tierOf(level), title: levelTitle(level),
  };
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

/** Livello successivo nello stesso blocco, se è giocabile. */
export function nextMatch({ mode, level, tier }) {
  const next = tier?.levels[tier.levels.indexOf(level) + 1];
  return next && isUnlocked(mode, next) ? levelMatch(mode, next) : undefined;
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
  const timed = mode === 'timed' && nextToPlay('timed');
  if (timed) return levelMatch('timed', timed);
  const classic = nextToPlay('classic');
  return classic && levelMatch('classic', classic);
}
