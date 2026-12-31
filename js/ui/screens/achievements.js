import { groups } from '../../data/achievements.js';
import { t } from '../../i18n/index.js';
import { listAchievements } from '../../services/achievements.js';
import { markAchievementsSeen, newAchievements } from '../../services/storage.js';
import { h, header, icon } from '../dom.js';
import { progressBar } from '../lockedDialog.js';

export function achievementsScreen() {
  const fresh = newAchievements();
  markAchievementsSeen();
  const list = listAchievements();
  const item = (a) => h('li', { class: `goal${a.earned ? ' earned' : ''}` },
    icon(a.earned ? 'check' : 'lock'),
    h('div', {},
      h('strong', {}, t(`goal.${a.id}`), fresh.includes(a.id) ? h('em', {}, t('goals.new')) : null),
      h('small', {}, t(a.earned ? 'goals.unlocked' : 'goals.reward', { reward: t(`goal.${a.id}.reward`) })),
      a.earned ? null : progressBar(a)));
  return {
    el: h('main', { class: 'screen scroll goals' },
      header(t('menu.achievements'), t('goals.count', { n: list.filter((a) => a.earned).length, total: list.length })),
      ...groups.flatMap((group) => [
        h('h2', { class: 'section-title' }, t(`goals.${group}`)),
        h('ul', { class: 'goal-list' }, list.filter((a) => a.group === group).map(item)),
      ]),
      h('p', { class: 'note' }, t('goals.where'))),
  };
}
