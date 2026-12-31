import { streaks } from '../../core/daily.js';
import { dateKey, formatDate } from '../../core/dates.js';
import { t } from '../../i18n/index.js';
import {
  interruptedMatch, preferredTier, suggestedMatch, tierProgress,
} from '../../services/matches.js';
import {
  dailyRecord, dailyRecords, loadGame, selectMode, selectedMode,
} from '../../services/storage.js';
import { VERSION } from '../../version.js';
import { h, icon } from '../dom.js';
import { openScreen } from '../router.js';
import { tabs } from '../tabs.js';
import { createTile } from '../tileView.js';

// Drago verde, crisantemo, drago rosso: solo decorazione.
const SHOWCASE = [32, 36, 31];

/** Modalità scelta, prossima partita e accesso ai suoi livelli. */
function playCard() {
  const mode = selectedMode();
  const paused = interruptedMatch(mode);
  const match = paused ?? suggestedMatch(mode);
  const tier = match?.tier ?? preferredTier(mode);
  const card = h('section', { class: 'panel play-card' },
    tabs(['classic', 'timed'].map((id) => ({ id, label: t(`mode.${id}`) })), mode, (id) => {
      selectMode(id);
      card.replaceWith(playCard());
    }),
    h('h2', {}, match?.title ?? t('menu.allDone')),
    h('p', { class: 'muted-text' }, tierProgress(mode, tier)),
    h('button', {
      class: 'btn btn-primary btn-play',
      type: 'button',
      onclick: () => (match ? openScreen('game', { match }) : openScreen('levels', { mode })),
    }, t(paused ? 'menu.resume' : 'menu.play')),
    h('button', {
      class: 'btn btn-levels', type: 'button', onclick: () => openScreen('levels', { mode, tier }),
    }, t('menu.chooseLevel')));
  return card;
}

function dailyCard() {
  const today = dateKey();
  const { current } = streaks(dailyRecords(), today);
  let state = 'daily.todo';
  if (loadGame(`d-${today}`)) state = 'daily.paused';
  else if (dailyRecord(today)) state = 'daily.doneToday';
  return h('button', { class: 'panel daily-card', type: 'button', onclick: () => openScreen('daily') },
    icon('calendar'),
    h('span', {}, h('strong', {}, t('menu.daily')), h('small', {}, `${formatDate(today)} · ${t(state)}`)),
    current ? h('span', { class: 'streak' }, h('strong', {}, String(current)), h('small', {}, t(current === 1 ? 'daily.day' : 'daily.days'))) : null);
}

const toolItem = (name, iconName) => h('button', {
  class: 'menu-tool', type: 'button', onclick: () => openScreen(name),
}, icon(iconName), h('span', {}, t(`menu.${name}`)));

export function menuScreen(app) {
  const showcase = SHOWCASE.map((symbol) => createTile(
    app.collection.face({ symbol: symbol % app.collection.size }),
  ));
  return {
    el: h('main', { class: 'screen scroll menu' },
      h('header', { class: 'brand' },
        h('div', { class: 'showcase', 'aria-hidden': 'true' }, showcase),
        h('h1', {}, t('app.title')),
        h('p', {}, t('app.subtitle'))),
      playCard(),
      dailyCard(),
      h('nav', { class: 'menu-tools' }, toolItem('stats', 'chart'), toolItem('settings', 'settings')),
      h('footer', { class: 'version' }, t('menu.version', { n: VERSION }))),
    refreshOnReturn: true,
  };
}
