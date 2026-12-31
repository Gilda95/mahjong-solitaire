import { t } from '../../i18n/index.js';
import { currentLevel, interruptedLevel, levelNumber } from '../../services/progress.js';
import { VERSION } from '../../version.js';
import { h } from '../dom.js';
import { openScreen } from '../router.js';
import { createTile } from '../tileView.js';

// Drago verde, crisantemo, drago rosso: solo decorazione.
const SHOWCASE = [32, 36, 31];

function item(label, onclick) {
  return h('button', { class: 'btn menu-item', type: 'button', onclick, disabled: !onclick },
    label, onclick ? null : h('small', {}, t('soon')));
}

/** Riprende la partita interrotta, altrimenti apre il prossimo livello. */
function playButton() {
  const paused = interruptedLevel();
  const level = paused ?? currentLevel();
  return h('button', {
    class: 'btn btn-primary btn-play',
    type: 'button',
    onclick: () => (level ? openScreen('game', { level }) : openScreen('levels')),
  },
  t(paused ? 'menu.resume' : 'menu.play'),
  h('small', {}, level
    ? t('levels.name', { n: levelNumber(level), name: level.name })
    : t('menu.allDone')));
}

export function menuScreen(app) {
  const showcase = SHOWCASE.map((symbol) => createTile(
    app.collection.face({ symbol: symbol % app.collection.size }),
  ));
  const levels = () => openScreen('levels');
  return {
    el: h('main', { class: 'screen scroll menu' },
      h('header', { class: 'brand' },
        h('div', { class: 'showcase', 'aria-hidden': 'true' }, showcase),
        h('h1', {}, t('app.title')),
        h('p', {}, t('app.subtitle'))),
      h('nav', { class: 'menu-list' },
        playButton(),
        item(t('menu.classic'), levels),
        item(t('menu.timed')),
        item(t('menu.daily')),
        item(t('menu.levels'), levels),
        h('div', { class: 'menu-pair' },
          item(t('menu.stats')),
          item(t('menu.settings'), () => openScreen('settings')))),
      h('footer', { class: 'version' }, t('menu.version', { n: VERSION }))),
  };
}
