import { levels } from '../../data/levels.js';
import { t } from '../../i18n/index.js';
import { currentLevel, isUnlocked, levelNumber } from '../../services/progress.js';
import { levelRecord, loadGame } from '../../services/storage.js';
import { h, icon } from '../dom.js';
import { goHome, openScreen } from '../router.js';
import { starRow } from '../stars.js';

function card(level) {
  const n = levelNumber(level);
  const record = levelRecord(level.id);
  const unlocked = isUnlocked(level);
  const current = level === currentLevel();
  const paused = Boolean(loadGame(level.id));
  let state = 'levels.locked';
  if (record) state = 'levels.done';
  else if (unlocked) state = 'levels.open';
  const label = [t('levels.name', { n, name: level.name }), t(state)];
  if (record) label.push(t('won.stars', { n: record.stars }));
  if (paused) label.push(t('levels.paused'));

  return h('button', {
    class: `level${current ? ' current' : ''}${record ? ' done' : ''}`,
    type: 'button',
    disabled: !unlocked,
    'aria-label': label.join(', '),
    onclick: () => openScreen('game', { level }),
  },
  h('strong', {}, String(n)),
  h('span', { class: 'level-name' }, level.name),
  unlocked ? starRow(record?.stars ?? 0) : icon('lock'),
  paused ? h('span', { class: 'level-paused' }) : null);
}

export function levelsScreen() {
  const done = levels.filter((l) => levelRecord(l.id));
  const stars = done.reduce((sum, l) => sum + levelRecord(l.id).stars, 0);
  const grid = h('div', { class: 'level-grid' }, levels.map(card));
  return {
    el: h('main', { class: 'screen scroll levels' },
      h('header', { class: 'topbar' },
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('back'), onclick: goHome }, icon('back')),
        h('div', {},
          h('h1', {}, t('menu.levels')),
          h('p', { class: 'pairs' }, t('levels.summary', {
            done: done.length, total: levels.length, stars, max: levels.length * 3,
          })))),
      grid),
    onShow: () => grid.querySelector('.current')?.scrollIntoView({ block: 'center' }),
  };
}
