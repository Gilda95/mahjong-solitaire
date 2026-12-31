import { dateKey } from '../../core/dates.js';
import { t } from '../../i18n/index.js';
import { levels } from '../../data/levels.js';
import { interruptedMatch, recordOf, suggestedMatch } from '../../services/matches.js';
import { dailyRecord } from '../../services/storage.js';
import { VERSION } from '../../version.js';
import { h, icon } from '../dom.js';
import { openScreen } from '../router.js';
import { createTile } from '../tileView.js';

// Drago verde, crisantemo, drago rosso: solo decorazione.
const SHOWCASE = [32, 36, 31];

/** Modalità di gioco: le tre voci principali. */
const modeItem = (name, iconName, note, screen, params) => h('button', {
  class: 'btn menu-item', type: 'button', onclick: () => openScreen(screen, params),
}, icon(iconName), h('span', {}, t(`menu.${name}`)), h('small', {}, note));

/** Strumenti: voci secondarie, volutamente diverse dalle modalità. */
const toolItem = (label, iconName, screen) => h('button', {
  class: 'menu-tool', type: 'button', onclick: () => openScreen(screen),
}, icon(iconName), h('span', {}, t(label)));

const progress = (mode) => `${levels.filter((l) => recordOf(mode, l)).length}/${levels.length}`;

/** Riprende la partita interrotta, altrimenti propone la prossima. */
function playButton() {
  const paused = interruptedMatch();
  const match = paused ?? suggestedMatch();
  return h('button', {
    class: 'btn btn-primary btn-play',
    type: 'button',
    onclick: () => (match ? openScreen('game', { match }) : openScreen('levels')),
  },
  t(paused ? 'menu.resume' : 'menu.play'),
  h('small', {}, match
    ? `${t(`menu.${match.mode}`)} · ${match.title}`
    : t('menu.allDone')));
}

export function menuScreen(app) {
  const showcase = SHOWCASE.map((symbol) => createTile(
    app.collection.face({ symbol: symbol % app.collection.size }),
  ));
  const daily = t(dailyRecord(dateKey()) ? 'daily.doneToday' : 'daily.todo');
  return {
    el: h('main', { class: 'screen scroll menu' },
      h('header', { class: 'brand' },
        h('div', { class: 'showcase', 'aria-hidden': 'true' }, showcase),
        h('h1', {}, t('app.title')),
        h('p', {}, t('app.subtitle'))),
      h('nav', { class: 'menu-list' },
        playButton(),
        modeItem('classic', 'tiles', progress('classic'), 'levels', { mode: 'classic' }),
        modeItem('timed', 'clock', progress('timed'), 'levels', { mode: 'timed' }),
        modeItem('daily', 'calendar', daily, 'daily'),
        h('div', { class: 'menu-tools' },
          toolItem('menu.levelsShort', 'grid', 'levels'),
          toolItem('menu.stats', 'chart', 'stats'),
          toolItem('menu.settings', 'settings', 'settings'))),
      h('footer', { class: 'version' }, t('menu.version', { n: VERSION }))),
    refreshOnReturn: true,
  };
}
