import { DAILY_HISTORY, streaks } from '../../core/daily.js';
import { addDays, dateKey, formatDate, weekday } from '../../core/dates.js';
import { t } from '../../i18n/index.js';
import { dailyMatch } from '../../services/matches.js';
import { dailyRecord, dailyRecords, loadGame } from '../../services/storage.js';
import { formatTime, h, header, icon } from '../dom.js';
import { openScreen } from '../router.js';
import { starRow } from '../stars.js';

const play = (date) => openScreen('game', { match: dailyMatch(date) });
const isPaused = (date) => Boolean(loadGame(`d-${date}`));

function todayCard(today) {
  const record = dailyRecord(today);
  let action = 'daily.play';
  if (isPaused(today)) action = 'menu.resume';
  else if (record) action = 'won.replay';
  return h('section', { class: 'panel today' },
    h('h2', {}, formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })),
    record
      ? h('p', { class: 'today-result' }, starRow(record.stars), formatTime(record.bestTime))
      : h('p', { class: 'muted-text' }, t('daily.todo')),
    h('button', { class: 'btn btn-primary', type: 'button', onclick: () => play(today) }, t(action)));
}

function dayCell(date, today) {
  const record = dailyRecord(date);
  const label = [formatDate(date), record ? t('won.stars', { n: record.stars }) : t('levels.open')];
  if (isPaused(date)) label.push(t('levels.paused'));
  return h('button', {
    class: `day${record ? ' done' : ''}${date === today ? ' is-today' : ''}`,
    type: 'button',
    'aria-label': label.join(', '),
    onclick: () => play(date),
  },
  String(Number(date.slice(8))),
  record ? h('span', { class: 'day-mark' }, icon(record.stars === 3 ? 'star' : 'check')) : null,
  isPaused(date) ? h('span', { class: 'level-paused' }) : null);
}

export function dailyScreen() {
  const today = dateKey();
  const first = addDays(today, -DAILY_HISTORY);
  const dates = Array.from({ length: DAILY_HISTORY + 1 }, (_, i) => addDays(first, i));
  const { current, longest } = streaks(dailyRecords(), today);
  const names = Array.from({ length: 7 }, (_, i) => h('span', { class: 'day-name', 'aria-hidden': 'true' },
    formatDate(addDays('2024-01-01', i), { weekday: 'short' })));
  const blanks = Array.from({ length: weekday(first) }, () => h('span'));
  return {
    el: h('main', { class: 'screen scroll daily' },
      header(t('menu.daily'), t('daily.streak', { n: current, best: longest })),
      todayCard(today),
      h('h2', { class: 'section-title' }, t('daily.past')),
      h('p', { class: 'note' }, t('daily.note')),
      h('div', { class: 'calendar' }, names, blanks, dates.map((d) => dayCell(d, today)))),
    refreshOnReturn: true,
  };
}
