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

export async function applyUiTheme(id) {
  const theme = await getJson(`ui/${await resolve('ui', id)}.json`);
  for (const [name, value] of Object.entries(theme.vars)) {
    document.documentElement.style.setProperty(`--${name}`, value);
  }
  document.querySelector('meta[name="theme-color"]').content = theme.themeColor;
  return theme;
}

export async function loadCollection(id) {
  const folder = `tiles/${await resolve('tiles', id)}`;
  const { symbols, ...info } = await getJson(`${folder}/collection.json`);
  await Promise.all(symbols.map(async (s) => {
    s.src = await loadImage(`${folder}/${s.image}`);
  }));
  return {
    ...info,
    size: symbols.length,
    /** Faccia logica -> { src, label, index? } */
    face: ({ symbol }) => symbols[symbol],
  };
}
