import { groups } from '../../data/achievements.js';
import { t } from '../../i18n/index.js';
import { listAchievements } from '../../services/achievements.js';
import { hapticLayer, vibrate } from '../../services/haptics.js';
import { play } from '../../services/sound.js';
import { claimAchievement } from '../../services/storage.js';
import { openDialog } from '../dialog.js';
import { h, header, icon } from '../dom.js';
import { progressBar } from '../lockedDialog.js';
import { rewardView } from '../rewardView.js';

const stateOf = ({ earned, claimed }) => {
  if (!earned) return { name: 'open', icon: 'lock', text: 'goals.reward' };
  return claimed
    ? { name: 'claimed', icon: 'check', text: 'goals.unlocked' }
    : { name: 'ready', icon: 'trophy', text: 'goals.reward' };
};

export function achievementsScreen(app) {
  const el = h('main', { class: 'screen scroll goals' });

  async function claim({ id, reward }) {
    claimAchievement(id);
    play('match');
    vibrate('match');
    draw();
    const preview = await rewardView(reward, app.collection.preview);
    if (!el.isConnected) return;
    openDialog({
      title: t(`goal.${id}.reward`),
      body: [
        preview && h('div', { class: 'reward' }, preview),
        h('p', {}, t(reward.startsWith('avatar/') ? 'goals.inProfile' : 'goals.inThemes')),
      ].filter(Boolean),
      actions: [{ id: 'close', label: t('goals.done') }],
      cancel: 'close',
    });
  }

  function item(a) {
    const state = stateOf(a);
    return h('li', { class: `goal ${state.name}` },
      icon(state.icon),
      h('div', {},
        h('strong', {}, t(`goal.${a.id}`)),
        h('small', {}, t(state.text, { reward: t(`goal.${a.id}.reward`) })),
        a.earned ? null : progressBar(a),
        state.name === 'ready' ? h('button', {
          class: 'btn btn-primary goal-claim',
          type: 'button',
          'aria-label': `${t('goals.claim')}: ${t(`goal.${a.id}.reward`)}`,
          onclick: () => claim(a),
        }, t('goals.claim'), hapticLayer()) : null));
  }

  const section = (key, list) => (list.length ? [
    h('h2', { class: 'section-title' }, t(key)),
    h('ul', { class: 'goal-list' }, list.map(item)),
  ] : []);

  function draw() {
    const list = listAchievements();
    const ready = list.filter((a) => a.earned && !a.claimed);
    el.replaceChildren(
      header(t('menu.achievements'), t('goals.count', { n: list.filter((a) => a.earned).length, total: list.length })),
      ...section('goals.toClaim', ready),
      ...groups.flatMap((group) => section(`goals.${group}`, list.filter((a) => a.group === group && !ready.includes(a)))),
      h('p', { class: 'note' }, t('goals.where')),
    );
  }

  draw();
  return { el };
}
