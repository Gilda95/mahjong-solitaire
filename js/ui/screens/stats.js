import { streaks } from '../../core/daily.js';
import { dateKey } from '../../core/dates.js';
import { levels } from '../../data/levels.js';
import { t } from '../../i18n/index.js';
import { levelNumber } from '../../services/matches.js';
import {
  dailyRecords, levelRecord, stats, timedRecord,
} from '../../services/storage.js';
import { formatTime, h, header } from '../dom.js';

const section = (title, rows) => [
  h('h2', { class: 'section-title' }, title),
  h('dl', { class: 'panel summary' }, rows.map(([key, value]) => h('div', {},
    h('dt', {}, t(key)), h('dd', {}, String(value))))),
];

function played({ played: n, won }) {
  return [
    ['stats.played', n],
    ['stats.won', won],
    ['stats.rate', n ? `${Math.round((won / n) * 100)}%` : '–'],
  ];
}

function timesTable() {
  const rows = levels.filter((l) => levelRecord(l.id) || timedRecord(l.id));
  const time = (record) => (record ? formatTime(record.bestTime) : '–');
  if (!rows.length) return h('p', { class: 'panel empty' }, t('stats.noTimes'));
  return h('table', { class: 'panel times' },
    h('thead', {}, h('tr', {},
      h('th', { scope: 'col' }, t('stats.level')),
      h('th', { scope: 'col' }, t('mode.classic')),
      h('th', { scope: 'col' }, t('mode.timed')))),
    h('tbody', {}, rows.map((l) => h('tr', {},
      h('th', { scope: 'row' }, t('levels.name', { n: levelNumber(l), name: l.name })),
      h('td', {}, time(levelRecord(l.id))),
      h('td', {}, time(timedRecord(l.id)))))));
}

export function statsScreen() {
  const { classic, timed, daily } = stats();
  const total = {
    played: classic.played + timed.played + daily.played,
    won: classic.won + timed.won + daily.won,
  };
  const count = (find) => levels.filter((l) => find(l.id)).length;
  const sumStars = (list) => list.reduce((sum, r) => sum + r.stars, 0);
  const days = Object.values(dailyRecords());
  const { current, longest } = streaks(dailyRecords(), dateKey());
  const of = (n) => `${n}/${levels.length}`;
  return {
    el: h('main', { class: 'screen scroll stats' },
      header(t('menu.stats')),
      section(t('stats.total'), played(total)),
      section(t('menu.classic'), [
        ...played(classic),
        ['stats.levels', of(count(levelRecord))],
        ['stats.stars', `${sumStars(levels.map((l) => levelRecord(l.id)).filter(Boolean))}/${levels.length * 3}`],
      ]),
      section(t('menu.timed'), [...played(timed), ['stats.levels', of(count(timedRecord))]]),
      section(t('menu.daily'), [
        ...played(daily),
        ['stats.days', days.length],
        ['stats.stars', sumStars(days)],
        ['stats.streak', current],
        ['stats.longest', longest],
      ]),
      h('h2', { class: 'section-title' }, t('stats.times')),
      timesTable()),
  };
}
