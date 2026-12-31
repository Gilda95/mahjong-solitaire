import { t } from '../i18n/index.js';
import { listAchievements } from '../services/achievements.js';
import { openDialog } from './dialog.js';
import { h } from './dom.js';
import { openScreen } from './router.js';

/** Barra di avanzamento con il conteggio, per gli obiettivi in più passi. */
export function progressBar({ value, goal }) {
  if (goal === 1) return null;
  return h('span', { class: 'progress' },
    h('progress', { max: goal, value }),
    h('small', {}, `${value}/${goal}`));
}

/** Spiega come ottenere un contenuto ancora chiuso (`lock`: vedi lockOf). */
export async function showLocked({ id, upcoming }, name) {
  if (upcoming) {
    openDialog({
      title: name,
      body: [h('p', {}, t('goals.upcoming'))],
      actions: [{ id: 'close', label: t('close') }],
      cancel: 'close',
    });
    return;
  }
  const achievement = listAchievements().find((a) => a.id === id);
  if (achievement.earned) {
    const choice = await openDialog({
      title: t(`goal.${id}.reward`),
      body: [h('p', {}, t('goals.ready'))],
      actions: [{ id: 'goals', label: t('goals.open') }, { id: 'close', label: t('close') }],
      cancel: 'close',
    });
    if (choice === 'goals') openScreen('achievements');
    return;
  }
  openDialog({
    title: t(`goal.${id}.reward`),
    body: [h('p', {}, t('goals.howTo')), h('p', { class: 'record' }, t(`goal.${id}`)), progressBar(achievement)].filter(Boolean),
    actions: [{ id: 'close', label: t('close') }],
    cancel: 'close',
  });
}
