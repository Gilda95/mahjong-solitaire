// Carica temi e collezioni da /themes. Il resto dell'app conosce solo le
// variabili CSS e collection.face(): aggiungere un tema non richiede codice.

export const url = (path) => new URL(`../../themes/${path}`, import.meta.url).href;

export async function getJson(path) {
  const res = await fetch(url(path));
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

/**
 * Scarica un'immagine e la tiene in memoria. Il gioco parte solo quando ci
 * sono tutte: nessuna tessera può apparire bianca per una rete lenta.
 */
export async function loadImage(src, retries = 2) {
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`${src}: ${res.status}`);
    const objectUrl = URL.createObjectURL(await res.blob());
    const img = new Image();
    img.src = objectUrl;
    await img.decode();
    return objectUrl;
  } catch (error) {
    if (!retries) throw error;
    return loadImage(src, retries - 1);
  }
}

const index = getJson('index.json');

/** Usa l'id salvato se esiste ancora, altrimenti quello predefinito. */
async function resolve(kind, id) {
  const all = await index;
  return all[kind].includes(id) ? id : all.default[kind];
}

const readUiTheme = (id) => getJson(`ui/${id}.json`);

export async function applyUiTheme(id) {
  const theme = await readUiTheme(await resolve('ui', id));
  for (const [name, value] of Object.entries(theme.vars)) {
    document.documentElement.style.setProperty(`--${name}`, value);
  }
  document.querySelector('meta[name="theme-color"]').content = theme.themeColor;
  return theme;
}

const readBackground = (id) => getJson(`backgrounds/${id}.json`);
const patternOf = ({ image }) => (image ? `url("${url(`backgrounds/${image}`)}")` : 'none');

export async function applyBackground(id) {
  const background = await readBackground(await resolve('backgrounds', id));
  document.documentElement.style.setProperty('--pattern', patternOf(background));
  return background;
}

const readCollection = (id) => getJson(`tiles/${id}/collection.json`);

/** Simboli mostrati nelle anteprime: quelli scelti dalla collezione o i primi. */
function previewOf({ preview = [], symbols }) {
  const chosen = preview.map((id) => symbols.find((s) => s.id === id)).filter(Boolean);
  return chosen.length ? chosen : symbols.slice(0, 5);
}

const loaded = new Map(); // id -> collezione già pronta

export async function loadCollection(savedId) {
  const id = await resolve('tiles', savedId);
  if (!loaded.has(id)) {
    const data = await readCollection(id);
    const { symbols } = data;
    await Promise.all(symbols.map(async (s) => {
      s.src = await loadImage(url(`tiles/${id}/${s.image}`));
    }));
    loaded.set(id, {
      id,
      name: data.name,
      size: symbols.length,
      preview: previewOf(data),
      /** Faccia logica -> { src, label, index? } */
      face: ({ symbol }) => symbols[symbol],
    });
  }
  return loaded.get(id);
}

/** Tutto ciò che si può scegliere, con il necessario per le anteprime. */
export async function listThemes() {
  const all = await index;
  const [ui, backgrounds, tiles] = await Promise.all([
    Promise.all(all.ui.map(readUiTheme)),
    Promise.all(all.backgrounds.map(async (id) => {
      const background = await readBackground(id);
      return { ...background, pattern: patternOf(background) };
    })),
    Promise.all(all.tiles.map(async (id) => {
      const data = await readCollection(id);
      for (const s of data.symbols) s.src = url(`tiles/${id}/${s.image}`);
      return { id, name: data.name, symbols: data.symbols, preview: previewOf(data) };
    })),
  ]);
  return { ui, backgrounds, tiles };
}
