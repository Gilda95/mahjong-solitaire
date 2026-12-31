import { levels, tiers } from '../../data/levels.js';
import { t } from '../../i18n/index.js';
import {
  currentLevel, isUnlocked, levelMatch, levelNumber, limitOf, missingFor, preferredTier, recordOf,
  starsOf, tierOf,
} from '../../services/matches.js';
import { lastMode, loadGame } from '../../services/storage.js';
import { formatTime, h, header, icon } from '../dom.js';
import { openScreen } from '../router.js';
import { starRow } from '../stars.js';
import { tabs } from '../tabs.js';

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
    class: `level${level === currentLevel(mode, tierOf(level)) ? ' current' : ''}${record ? ' done' : ''}`,
    type: 'button',
    disabled: !unlocked,
    'aria-label': label.join(', '),
    onclick: () => openScreen('game', { match }),
  },
  h('strong', {}, String(levelNumber(level))),
  result(mode, level, record),
  paused ? h('span', { class: 'level-paused' }) : null);
}

function progress(key, mode, list) {
  const stars = list.map((l) => starsOf(mode, l));
  return t(key, {
    done: stars.filter(Boolean).length,
    total: list.length,
    stars: stars.reduce((a, b) => a + b),
    max: list.length * 3,
  });
}

/** Avanzamento del blocco oppure, se è chiuso, quanto manca per aprirlo. */
function tierNote(mode, tier) {
  const n = missingFor(mode, tier);
  if (!n) return progress('tier.progress', mode, tier.levels);
  const previous = tiers[tiers.indexOf(tier) - 1];
  return t(n === 1 ? 'tier.missingOne' : 'tier.missing', {
    n, tier: t(`tier.${previous.id}`),
  });
}

/** Intestazione e schede restano ferme: scorre solo la griglia dei livelli. */
export function levelsScreen({
  mode = lastMode() === 'timed' ? 'timed' : 'classic', tier = preferredTier(mode),
} = {}) {
  const modes = ['classic', 'timed'].map((id) => ({ id, label: t(`mode.${id}`) }));
  const blocks = tiers.map((x) => ({
    id: x.id, label: t(`tier.${x.id}`), locked: missingFor(mode, x) > 0,
  }));
  const grid = h('div', { class: 'level-grid' }, tier.levels.map((l) => card(mode, l)));
  const list = h('div', { class: 'level-list scroll' }, grid);
  return {
    el: h('main', { class: 'screen levels' },
      header(t('menu.levels'), progress('levels.summary', mode, levels)),
      tabs(modes, mode, (id) => openScreen('levels', { mode: id, tier })),
      tabs(blocks, tier.id, (id) => openScreen('levels', { mode, tier: tiers.find((x) => x.id === id) })),
      h('p', { class: 'tier-note' }, tierNote(mode, tier)),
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
