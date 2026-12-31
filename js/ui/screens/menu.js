import { levels } from '../../data/levels.js';
import { t } from '../../i18n/index.js';
import { levelRecord } from '../../services/storage.js';
import { VERSION } from '../../version.js';
import { h, icon } from '../dom.js';
import { openScreen } from '../router.js';
import { createTile } from '../tileView.js';

// Drago verde, crisantemo, drago rosso: solo decorazione.
const SHOWCASE = [32, 36, 31];

function item(label, onclick, extra) {
  return h('button', { class: 'btn menu-item', type: 'button', onclick, disabled: !onclick },
    label, extra ?? (onclick ? null : h('small', {}, t('soon'))));
}

export function starRow(count) {
  return h('span', { class: 'stars', role: 'img', 'aria-label': t('won.stars', { n: count }) },
    [1, 2, 3].map((n) => {
      const star = icon('star');
      star.classList.toggle('on', n <= count);
      return star;
    }));
}

export function menuScreen(app) {
  const [level] = levels;
  const play = () => openScreen('game', { level });
  const record = levelRecord(level.id);
  const showcase = SHOWCASE.map((symbol) => createTile(
    app.collection.face({ symbol: symbol % app.collection.size }),
  ));
  return {
    el: h('main', { class: 'screen menu' },
      h('header', { class: 'brand' },
        h('div', { class: 'showcase', 'aria-hidden': 'true' }, showcase),
        h('h1', {}, t('app.title')),
        h('p', {}, t('app.subtitle'))),
      h('nav', { class: 'menu-list' },
        h('button', { class: 'btn btn-primary btn-play', type: 'button', onclick: play }, t('menu.play')),
        item(t('menu.classic'), play, record ? starRow(record.stars) : null),
        item(t('menu.timed')),
        item(t('menu.daily')),
        item(t('menu.levels')),
        h('div', { class: 'menu-pair' },
          item(t('menu.stats')),
          item(t('menu.settings'), () => openScreen('settings')))),
      h('footer', { class: 'version' }, t('menu.version', { n: VERSION }))),
  };
}
