// Carica temi e collezioni da /themes. Il resto dell'app conosce solo le
// variabili CSS e collection.face(): aggiungere un tema non richiede codice.

const url = (path) => new URL(`../../themes/${path}`, import.meta.url).href;

async function getJson(path) {
  const res = await fetch(url(path));
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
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
  for (const s of symbols) {
    for (const v of s.variants) {
      v.src = url(`${folder}/${v.image}`);
      new Image().src = v.src; // precaricamento
    }
  }
  return {
    ...info,
    size: symbols.length,
    /** Faccia logica -> { src, label, index? } */
    face({ symbol, variant }) {
      const { variants } = symbols[symbol];
      return variants[variant % variants.length];
    },
  };
}
