// Salvataggio automatico in LocalStorage. Il prefisso evita conflitti con
// altri progetti pubblicati sullo stesso dominio github.io.

const KEY = 'mahjong-solitaire/save';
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
});

function load() {
  const base = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.version !== VERSION) return base;
    return {
      ...base,
      ...saved,
      settings: { ...base.settings, ...saved.settings },
      stats: { ...base.stats, ...saved.stats },
    };
  } catch {
    return base; // dati assenti, corrotti o archivio non accessibile
  }
}

const data = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Archivio pieno o bloccato: si continua a giocare senza salvare.
  }
}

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
