import { t } from '../../i18n/index.js';
import { lockOf } from '../../services/achievements.js';
import { setSetting, settings } from '../../services/storage.js';
import {
  applyBackground, applyUiTheme, listThemes, loadCollection,
} from '../../services/themes.js';
import { h, header, icon } from '../dom.js';
import { showLocked } from '../lockedDialog.js';
import { backgroundPreview, tilesRow, uiPreview } from '../rewardView.js';
import { openScreen } from '../router.js';

export function themesScreen(app) {
  const content = h('div', {});
  const status = h('p', { class: 'note', role: 'status' });
  const back = () => openScreen('settings');
  let choices;

  /** `content` è l'id con la cartella, come nei premi degli obiettivi. */
  function option(content, selected, name, preview, choose) {
    const lock = lockOf(content);
    return h('button', {
      class: `theme-option${lock ? ' locked' : ''}`,
      type: 'button',
      'aria-pressed': String(selected),
      'aria-label': lock ? `${name}, ${t('themes.locked')}` : undefined,
      onclick: lock ? () => showLocked(lock) : choose,
    }, preview, h('span', { class: 'theme-name' }, name),
    lock ? icon('lock') : null, selected ? icon('check') : null);
  }

  const group = (key, name, options) => [
    h('h2', { class: 'section-title' }, t(key)),
    h('div', { class: `theme-grid theme-grid-${name}` }, options),
  ];

  function draw() {
    const { ui, backgrounds, tiles } = choices;
    const { uiTheme, tileCollection, background } = settings();
    const isDefault = !uiTheme && !tileCollection && !background;
    const currentBackground = background ?? backgrounds[0].id;
    content.replaceChildren(
      ...group('themes.ui', 'ui', ui.map((x) => option(
        `ui/${x.id}`, x.id === app.theme.id, x.name, uiPreview(x, app.collection.preview), () => select({ uiTheme: x.id }),
      ))),
      ...group('themes.backgrounds', 'ui', backgrounds.map((x) => option(
        `backgrounds/${x.id}`, x.id === currentBackground, x.name, backgroundPreview(x), () => select({ background: x.id }),
      ))),
      ...group('themes.tiles', 'tiles', tiles.map((x) => option(
        `tiles/${x.id}`, x.id === app.collection.id, x.name, tilesRow(x.preview), () => select({ tileCollection: x.id }),
      ))),
      h('button', {
        class: 'btn theme-reset', type: 'button', disabled: isDefault, onclick: () => select({ uiTheme: null, tileCollection: null, background: null }),
      }, t('themes.reset')),
    );
  }

  /** Applica la scelta e la salva solo se tutto è stato caricato. */
  async function select(choice) {
    const { uiTheme, tileCollection, background } = { ...settings(), ...choice };
    status.textContent = '';
    try {
      const collection = await loadCollection(tileCollection);
      app.theme = await applyUiTheme(uiTheme);
      await applyBackground(background);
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
