import { levels } from '../../data/levels.js';
import { t } from '../../i18n/index.js';
import {
  currentLevel, isUnlocked, levelMatch, levelNumber, limitOf, recordOf, starsOf,
} from '../../services/matches.js';
import { lastMode, loadGame } from '../../services/storage.js';
import { formatTime, h, header, icon } from '../dom.js';
import { openScreen } from '../router.js';
import { starRow } from '../stars.js';

function result(mode, level, record) {
  if (!isUnlocked(mode, level)) return icon('lock');
  const stars = starRow(starsOf(mode, level));
  if (mode === 'classic') return stars;
  return [stars, h('span', { class: 'level-time' },
    icon(record ? 'check' : 'clock'), formatTime(record?.bestTime ?? limitOf(level)))];
}

function card(mode, level) {
  const match = levelMatch(mode, level);
  const record = recordOf(mode, level);
  const unlocked = isUnlocked(mode, level);
  const paused = Boolean(loadGame(match.key));
  let state = 'levels.locked';
  if (record) state = 'levels.done';
  else if (unlocked) state = 'levels.open';
  const label = [match.title, t(state)];
  if (record) label.push(t('won.stars', { n: starsOf(mode, level) }));
  if (record && mode === 'timed') label.push(formatTime(record.bestTime));
  if (paused) label.push(t('levels.paused'));

  return h('button', {
    class: `level${level === currentLevel(mode) ? ' current' : ''}${record ? ' done' : ''}`,
    type: 'button',
    disabled: !unlocked,
    'aria-label': label.join(', '),
    onclick: () => openScreen('game', { match }),
  },
  h('strong', {}, String(levelNumber(level))),
  result(mode, level, record),
  paused ? h('span', { class: 'level-paused' }) : null);
}

function summary(mode) {
  const stars = levels.map((l) => starsOf(mode, l));
  return t('levels.summary', {
    done: stars.filter(Boolean).length,
    total: levels.length,
    stars: stars.reduce((a, b) => a + b),
    max: levels.length * 3,
  });
}

/** Intestazione e schede restano ferme: scorre solo la griglia dei livelli. */
export function levelsScreen({ mode = lastMode() === 'timed' ? 'timed' : 'classic' } = {}) {
  const tab = (name) => h('button', {
    type: 'button',
    'aria-pressed': String(name === mode),
    onclick: () => openScreen('levels', { mode: name }),
  }, t(`mode.${name}`));
  const grid = h('div', { class: 'level-grid' }, levels.map((l) => card(mode, l)));
  const list = h('div', { class: 'level-list scroll' }, grid);
  return {
    el: h('main', { class: 'screen levels' },
      header(t('menu.levels'), summary(mode)),
      h('div', { class: 'tabs' }, tab('classic'), tab('timed')),
      list),
    onShow() {
      const current = grid.querySelector('.current');
      if (!current) return;
      const { top, bottom } = current.getBoundingClientRect();
      const box = list.getBoundingClientRect();
      if (bottom > box.bottom) list.scrollTop = (top + bottom) / 2 - (box.top + box.bottom) / 2;
    },
  };
}
