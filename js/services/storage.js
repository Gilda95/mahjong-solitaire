// Salvataggio automatico in LocalStorage. Il prefisso evita conflitti con
// altri progetti pubblicati sullo stesso dominio github.io.
//   .../save        impostazioni, livelli completati, statistiche
//   .../game/<id>   partita in corso di ciascun livello

const PREFIX = 'mahjong-solitaire/';
const VERSION = 1;

const defaults = () => ({
  version: VERSION,
  settings: {
    uiTheme: null,
    tileCollection: null,
    dimBlocked: true,
    showIndex: true,
    showTimer: false,
  },
  levels: {}, // id -> { stars, bestTime }
  stats: { played: 0, won: 0 },
  lastGame: null, // livello dell'ultima partita interrotta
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

function load() {
  const base = defaults();
  const saved = read('save');
  if (saved?.version !== VERSION) return base;
  return {
    ...base,
    ...saved,
    settings: { ...base.settings, ...saved.settings },
    stats: { ...base.stats, ...saved.stats },
  };
}

const data = load();
const save = () => write('save', data);

export const settings = () => data.settings;
export const levelRecord = (id) => data.levels[id];

export function setSetting(name, value) {
  data.settings[name] = value;
  save();
}

export function recordStart() {
  data.stats.played++;
  save();
}

export function recordWin(id, { stars, time }) {
  const old = data.levels[id];
  data.stats.won++;
  data.levels[id] = {
    stars: Math.max(stars, old?.stars ?? 0),
    bestTime: Math.min(time, old?.bestTime ?? Infinity),
  };
  save();
}

// Partite in corso

export const lastGame = () => data.lastGame;
export const loadGame = (id) => read(`game/${id}`);

export function saveGame(id, snapshot) {
  write(`game/${id}`, snapshot);
  if (data.lastGame === id) return;
  data.lastGame = id;
  save();
}

export function clearGame(id) {
  try {
    localStorage.removeItem(`${PREFIX}game/${id}`);
  } catch {
    // Archivio non accessibile: non c'era nulla da cancellare.
  }
  if (data.lastGame !== id) return;
  data.lastGame = null;
  save();
}

// Trasferimento dei progressi tra browser, app installata e altri telefoni

const CODE_PREFIX = 'MJ1.';

export function exportCode() {
  const { levels, stats } = data;
  return CODE_PREFIX + btoa(JSON.stringify({ levels, stats }));
}

/**
 * Unisce i progressi del codice a quelli presenti, tenendo i risultati
 * migliori: non si perde mai nulla. Restituisce false se il codice non è valido.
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
  for (const [id, record] of Object.entries(incoming.levels)) {
    const stars = Number(record?.stars);
    const bestTime = Number(record?.bestTime);
    if (!/^\w{1,20}$/.test(id) || ![1, 2, 3].includes(stars) || !(bestTime > 0)) continue;
    const old = data.levels[id];
    data.levels[id] = {
      stars: Math.max(stars, old?.stars ?? 0),
      bestTime: Math.min(bestTime, old?.bestTime ?? Infinity),
    };
  }
  for (const key of ['played', 'won']) {
    const value = Number(incoming.stats?.[key]);
    if (Number.isInteger(value) && value > data.stats[key]) data.stats[key] = value;
  }
  save();
  return true;
}
