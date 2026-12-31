import { t } from '../../i18n/index.js';
import { applyUiTheme, listThemes, loadCollection } from '../../services/themes.js';
import { setSetting, settings } from '../../services/storage.js';
import { h, header, icon } from '../dom.js';
import { openScreen } from '../router.js';
import { createTile } from '../tileView.js';

const tilesRow = (faces) => h('span', { class: 'showcase', 'aria-hidden': 'true' },
  faces.map((face) => createTile(face, 'span')));

/** Miniatura del menu con i colori del tema, letti dalle sue stesse variabili. */
function uiPreview(theme, faces) {
  const preview = h('span', { class: 'theme-preview', 'aria-hidden': 'true' },
    tilesRow(faces.slice(0, 3)),
    h('span', { class: 'mini-panel' }, h('span', { class: 'mini-play' }), h('span', { class: 'mini-button' })));
  for (const [name, value] of Object.entries(theme.vars)) preview.style.setProperty(`--${name}`, value);
  return preview;
}

export function themesScreen(app) {
  const content = h('div', {});
  const status = h('p', { class: 'note', role: 'status' });
  const back = () => openScreen('settings');
  let choices;

  const option = (selected, name, preview, choose) => h('button', {
    class: 'theme-option', type: 'button', 'aria-pressed': String(selected), onclick: choose,
  }, preview, h('span', { class: 'theme-name' }, name), selected ? icon('check') : null);

  const group = (key, name, options) => [
    h('h2', { class: 'section-title' }, t(key)),
    h('div', { class: `theme-grid theme-grid-${name}` }, options),
  ];

  function draw() {
    const { ui, tiles } = choices;
    const isDefault = !settings().uiTheme && !settings().tileCollection;
    content.replaceChildren(
      ...group('themes.ui', 'ui', ui.map((x) => option(
        x.id === app.theme.id, x.name, uiPreview(x, app.collection.preview), () => select({ uiTheme: x.id }),
      ))),
      ...group('themes.tiles', 'tiles', tiles.map((x) => option(
        x.id === app.collection.id, x.name, tilesRow(x.preview), () => select({ tileCollection: x.id }),
      ))),
      h('button', {
        class: 'btn theme-reset', type: 'button', disabled: isDefault, onclick: () => select({ uiTheme: null, tileCollection: null }),
      }, t('themes.reset')),
    );
  }

  /** Applica la scelta e la salva solo se tutto è stato caricato. */
  async function select(choice) {
    const { uiTheme, tileCollection } = { ...settings(), ...choice };
    status.textContent = '';
    try {
      const collection = await loadCollection(tileCollection);
      app.theme = await applyUiTheme(uiTheme);
      app.collection = collection;
    } catch {
      status.textContent = t('themes.error');
      return;
    }
    for (const [name, value] of Object.entries(choice)) setSetting(name, value);
    draw();
  }

  return {
    el: h('main', { class: 'screen scroll themes' }, header(t('settings.themes'), null, back), content, status),
    async onShow() {
      try {
        choices = await listThemes();
        draw();
      } catch {
        status.textContent = t('themes.error');
      }
    },
    onBack() {
      back();
      return true;
    },
  };
}
