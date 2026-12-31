// Salvataggio automatico in LocalStorage. Il prefisso evita conflitti con
// altri progetti pubblicati sullo stesso dominio github.io.
//   .../save         impostazioni, risultati, statistiche
//   .../game/<key>   partita in corso (key: vedi services/matches.js)

import { DAILY_HISTORY } from '../core/daily.js';
import { addDays, dateKey, isDateKey } from '../core/dates.js';
import { cleanProfile } from '../core/profile.js';

const PREFIX = 'mahjong-solitaire/';
const VERSION = 2;
const MODES = ['classic', 'timed', 'daily'];

const defaults = () => ({
  version: VERSION,
  settings: {
    uiTheme: null,
    tileCollection: null,
    background: null,
    dimBlocked: true,
    showIndex: true,
    showTimer: false,
    sounds: true,
    haptics: true,
    installAsked: false, // invito a installare già mostrato
  },
  profile: { name: '', picture: null }, // picture: vedi core/profile.js
  levels: {}, // id -> { stars, bestTime }
  timed: {}, // id -> { bestTime }, penalità comprese
  daily: {}, // data -> { stars, bestTime, onTime }
  stats: Object.fromEntries(MODES.map((m) => [m, { played: 0, won: 0 }])),
  feats: { noAids: 0 }, // vittorie senza aiuti
  achievements: [], // id degli obiettivi raggiunti (data/achievements.js)
  claimed: [], // id di quelli con il premio già riscattato
  lastGames: {}, // modalità -> key dell'ultima partita interrotta
  menuMode: 'classic', // modalità scelta nel menu
  lastTier: {}, // modalità -> blocco usato per ultimo
});

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key));
  } catch {
    return null; // dati corrotti o archivio non accessibile
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Archivio pieno o bloccato: si continua a giocare senza salvare.
  }
}

const modeOfKey = (key) => ({ t: 'timed', d: 'daily' }[key.match(/^([td])-/)?.[1]] ?? 'classic');

/** Fino alla 0.3.4 si ricordava una sola partita interrotta tra tutte le modalità. */
function upgradeMenu({ lastGame, lastMode, ...saved }) {
  return {
    ...(lastGame ? { lastGames: { [modeOfKey(lastGame)]: lastGame } } : {}),
    ...(lastMode === 'timed' ? { menuMode: 'timed' } : {}),
    ...saved,
  };
}

/** Nella versione 1 le statistiche riguardavano solo la modalità classica. */
const upgradeStats = (stats) => (stats && 'played' in stats ? { classic: stats } : stats);

function load() {
  const base = defaults();
  const saved = read('save');
  if (saved?.version !== 1 && saved?.version !== VERSION) return base;
  return {
    ...base,
    ...upgradeMenu(saved),
    version: VERSION,
    settings: { ...base.settings, ...saved.settings },
    profile: cleanProfile(saved.profile),
    feats: { ...base.feats, ...saved.feats },
    // Fino alla 0.7.1 i premi arrivavano da soli: quelli già ottenuti restano.
    claimed: saved.claimed ?? saved.achievements ?? base.claimed,
    stats: { ...base.stats, ...upgradeStats(saved.stats) },
  };
}

const data = load();
const save = () => write('save', data);

export const settings = () => data.settings;
export const profile = () => data.profile;
export const stats = () => data.stats;
export const selectedMode = () => data.menuMode;
export const lastTier = (mode) => data.lastTier[mode];
export const levelRecord = (id) => data.levels[id];
export const timedRecord = (id) => data.timed[id];
export const dailyRecord = (date) => data.daily[date];
export const dailyRecords = () => data.daily;

export function selectMode(mode) {
  data.menuMode = mode;
  save();
}

export function setSetting(name, value) {
  data.settings[name] = value;
  save();
}

export function setProfile(changes) {
  Object.assign(data.profile, changes);
  save();
}

/** Unisce due risultati tenendo il meglio di ciascun campo. */
function best(old, record) {
  const merged = { bestTime: Math.min(record.bestTime, old?.bestTime ?? Infinity) };
  if (record.stars) merged.stars = Math.max(record.stars, old?.stars ?? 0);
  if (record.onTime !== undefined) merged.onTime = record.onTime || Boolean(old?.onTime);
  return merged;
}

const TABLES = { classic: 'levels', timed: 'timed', daily: 'daily' };

export function recordStart(mode, tierId) {
  data.stats[mode].played++;
  if (mode !== 'daily') data.menuMode = mode;
  if (tierId) data.lastTier[mode] = tierId;
  save();
}

/** Registra una vittoria; true se migliora un miglior tempo precedente. */
export function recordWin(mode, id, record) {
  const table = data[TABLES[mode]];
  const old = table[id];
  table[id] = best(old, record);
  data.stats[mode].won++;
  save();
  return Boolean(old) && record.bestTime < old.bestTime;
}

// Obiettivi

export const feats = () => data.feats;
export const earnedAchievements = () => data.achievements;
export const claimedAchievements = () => data.claimed;
/** Obiettivi raggiunti con il premio ancora da riscattare. */
export const unclaimedAchievements = () => data.achievements.filter((id) => !data.claimed.includes(id));

export function recordFeat(name) {
  data.feats[name]++;
  save();
}

export function addAchievements(ids) {
  data.achievements.push(...ids);
  save();
}

export function claimAchievement(id) {
  if (!unclaimedAchievements().includes(id)) return;
  data.claimed.push(id);
  save();
}

// Partite in corso

export const lastGame = (mode) => data.lastGames[mode];
export const loadGame = (key) => read(`game/${key}`);

export function saveGame(key, snapshot) {
  write(`game/${key}`, snapshot);
  const mode = modeOfKey(key);
  if (data.lastGames[mode] === key) return;
  data.lastGames[mode] = key;
  save();
}

export function clearGame(key) {
  try {
    localStorage.removeItem(`${PREFIX}game/${key}`);
  } catch {
    // Archivio non accessibile: non c'era nulla da cancellare.
  }
  const mode = modeOfKey(key);
  if (data.lastGames[mode] !== key) return;
  delete data.lastGames[mode];
  save();
}

/** Elimina le partite interrotte di sfide non più giocabili. */
export function clearOldDailyGames() {
  const start = `${PREFIX}game/d-`;
  const oldest = `${start}${addDays(dateKey(), -DAILY_HISTORY)}`;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(start) && k < oldest)
      .forEach((k) => clearGame(k.slice(`${PREFIX}game/`.length)));
  } catch {
    // Archivio non accessibile.
  }
}

/** Riporta il gioco all'inizio; restano solo impostazioni e profilo. */
export function resetProgress() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(`${PREFIX}game/`))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // Archivio non accessibile.
  }
  Object.assign(data, defaults(), { settings: data.settings, profile: data.profile });
  save();
}

// Trasferimento dei progressi tra browser, app installata e altri telefoni

const CODE_PREFIX = 'MJ1.';

export function exportCode() {
  const {
    levels, timed, daily, stats: played, profile: me, feats: done, achievements, claimed,
  } = data;
  const json = JSON.stringify({
    levels, timed, daily, stats: played, profile: me, feats: done, achievements, claimed,
  });
  // btoa accetta solo caratteri semplici: accenti ed emoji diventano \uXXXX.
  const ascii = json.replace(/[\u0080-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
  return CODE_PREFIX + btoa(ascii);
}

/**
 * Unisce i progressi del codice a quelli presenti, tenendo i risultati
 * migliori: non si perde mai nulla. Il profilo del codice completa quello
 * presente, senza sostituirlo. Restituisce false se il codice non è valido.
 */
export function importCode(code) {
  const text = code.replace(/\s+/g, '');
  if (!text.startsWith(CODE_PREFIX)) return false;
  let incoming;
  try {
    incoming = JSON.parse(atob(text.slice(CODE_PREFIX.length)));
  } catch {
    return false;
  }
  if (!incoming?.levels || typeof incoming.levels !== 'object') return false;

  const isLevelId = (id) => /^\w{1,20}$/.test(id);
  const merge = (table, validId, needsStars) => {
    for (const [id, raw] of Object.entries(incoming[table] ?? {})) {
      const record = { bestTime: Number(raw?.bestTime) };
      if (needsStars) record.stars = Number(raw?.stars);
      if (table === 'daily') record.onTime = raw?.onTime === true;
      const ok = validId(id) && record.bestTime > 0
        && (!needsStars || [1, 2, 3].includes(record.stars));
      if (ok) data[table][id] = best(data[table][id], record);
    }
  };
  merge('levels', isLevelId, true);
  merge('timed', isLevelId, false);
  merge('daily', isDateKey, true);

  const noAids = Number(incoming.feats?.noAids);
  if (Number.isInteger(noAids)) data.feats.noAids = Math.max(data.feats.noAids, noAids);
  const mergeIds = (list, ids) => {
    if (!Array.isArray(ids)) return;
    const added = ids.filter((id) => typeof id === 'string' && isLevelId(id) && !list.includes(id));
    list.push(...new Set(added));
  };
  mergeIds(data.achievements, incoming.achievements);
  mergeIds(data.claimed, incoming.claimed ?? incoming.achievements);

  const me = cleanProfile(incoming.profile);
  data.profile.name ||= me.name;
  data.profile.picture ??= me.picture;

  const incomingStats = upgradeStats(incoming.stats);
  for (const mode of MODES) {
    for (const key of ['played', 'won']) {
      const value = Number(incomingStats?.[mode]?.[key]);
      if (Number.isInteger(value) && value > data.stats[mode][key]) data.stats[mode][key] = value;
    }
  }
  save();
  return true;
}
