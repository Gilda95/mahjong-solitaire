import { streaks } from '../../core/daily.js';
import { dateKey, formatDate } from '../../core/dates.js';
import { t } from '../../i18n/index.js';
import { applyUpdate, updateReady } from '../../services/install.js';
import {
  interruptedMatch, preferredTier, suggestedMatch, tierProgress,
} from '../../services/matches.js';
import {
  dailyRecord, dailyRecords, loadGame, profile, selectMode, selectedMode, unclaimedAchievements,
} from '../../services/storage.js';
import { VERSION } from '../../version.js';
import { avatarView } from '../avatarView.js';
import { h, icon } from '../dom.js';
import { inviteToInstall } from '../installDialog.js';
import { openScreen } from '../router.js';
import { tabs } from '../tabs.js';
import { createTile } from '../tileView.js';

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

const toolItem = (name, iconName, badge = 0) => h('button', {
  class: 'menu-tool', type: 'button', onclick: () => openScreen(name),
}, icon(iconName), h('span', {}, t(`menu.${name}`)), badge ? h('span', { class: 'badge' }, String(badge)) : null);

export function menuScreen(app) {
  const showcase = app.collection.preview.slice(0, 3).map((face) => createTile(face));
  return {
    el: h('main', { class: 'screen scroll menu' },
      h('div', { class: 'menu-top' },
        h('button', { class: 'profile-chip', type: 'button', onclick: () => openScreen('profile') },
          avatarView(), h('span', {}, profile().name || t('menu.createProfile'))),
        h('span', { class: 'version' },
          updateReady() ? h('button', { type: 'button', onclick: applyUpdate }, t('menu.update')) : null,
          t('menu.version', { n: VERSION }))),
      h('header', { class: 'brand' },
        h('div', { class: 'showcase', 'aria-hidden': 'true' }, showcase),
        h('h1', {}, t('app.title')),
        h('p', {}, t('app.subtitle'))),
      playCard(),
      dailyCard(),
      h('nav', { class: 'menu-tools' }, 
        toolItem('stats', 'chart'),
        toolItem('achievements', 'trophy', unclaimedAchievements().length),
        toolItem('settings', 'settings'))),
    onShow: inviteToInstall,
    refreshOnReturn: true,
  };
}
