import { dateKey } from '../../core/dates.js';
import { t } from '../../i18n/index.js';
import { interruptedMatch, suggestedMatch } from '../../services/matches.js';
import { dailyRecord } from '../../services/storage.js';
import { VERSION } from '../../version.js';
import { h } from '../dom.js';
import { openScreen } from '../router.js';
import { createTile } from '../tileView.js';

// Drago verde, crisantemo, drago rosso: solo decorazione.
const SHOWCASE = [32, 36, 31];

const item = (label, screen, params, note) => h('button', {
  class: 'btn menu-item', type: 'button', onclick: () => openScreen(screen, params),
}, label, note ? h('small', {}, note) : null);

/** Riprende la partita interrotta, altrimenti propone la prossima. */
function playButton() {
  const paused = interruptedMatch();
  const match = paused ?? suggestedMatch();
  const mode = match && match.mode !== 'classic' ? `${t(`mode.${match.mode}`)} · ` : '';
  return h('button', {
    class: 'btn btn-primary btn-play',
    type: 'button',
    onclick: () => (match ? openScreen('game', { match }) : openScreen('levels')),
  },
  t(paused ? 'menu.resume' : 'menu.play'),
  h('small', {}, match ? mode + match.title : t('menu.allDone')));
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
        item(t('menu.classic'), 'levels', { mode: 'classic' }),
        item(t('menu.timed'), 'levels', { mode: 'timed' }),
        item(t('menu.daily'), 'daily', undefined, daily),
        item(t('menu.levels'), 'levels'),
        h('div', { class: 'menu-pair' },
          item(t('menu.stats'), 'stats'),
          item(t('menu.settings'), 'settings'))),
      h('footer', { class: 'version' }, t('menu.version', { n: VERSION }))),
    refreshOnReturn: true,
  };
}
