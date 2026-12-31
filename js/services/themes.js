// Carica temi e collezioni da /themes. Il resto dell'app conosce solo le
// variabili CSS e collection.face(): aggiungere un tema non richiede codice.

const url = (path) => new URL(`../../themes/${path}`, import.meta.url).href;

async function getJson(path) {
  const res = await fetch(url(path));
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

/**
 * Scarica un'immagine e la tiene in memoria. Il gioco parte solo quando ci
 * sono tutte: nessuna tessera può apparire bianca per una rete lenta.
 */
async function loadImage(path, retries = 2) {
  try {
    const res = await fetch(url(path));
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    const objectUrl = URL.createObjectURL(await res.blob());
    const img = new Image();
    img.src = objectUrl;
    await img.decode();
    return objectUrl;
  } catch (error) {
    if (!retries) throw error;
    return loadImage(path, retries - 1);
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
      s.src = await loadImage(`tiles/${id}/${s.image}`);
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
  const [ui, tiles] = await Promise.all([
    Promise.all(all.ui.map(readUiTheme)),
    Promise.all(all.tiles.map(async (id) => {
      const data = await readCollection(id);
      const preview = previewOf(data).map((s) => ({ ...s, src: url(`tiles/${id}/${s.image}`) }));
      return { id, name: data.name, preview };
    })),
  ]);
  return { ui, tiles };
}
