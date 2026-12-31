import { t } from '../i18n/index.js';
import { installMethod, promptInstall } from '../services/install.js';
import { setSetting, settings, stats } from '../services/storage.js';
import { openDialog } from './dialog.js';
import { h } from './dom.js';

export async function showInstall() {
  const method = installMethod();
  if (!method) return;
  const steps = method === 'prompt' ? [] : [1, 2, 3].map((n) => h('li', {}, t(`install.${method}${n}`)));
  const choice = await openDialog({
    title: t('install.title'),
    body: [
      h('p', {}, t('install.text')),
      steps.length ? h('ol', { class: 'steps' }, steps) : null,
      method === 'ios' ? h('p', {}, t('install.iosProgress')) : null,
    ].filter(Boolean),
    actions: method === 'prompt'
      ? [{ id: 'install', label: t('install.confirm') }, { id: 'close', label: t('install.later') }]
      : [{ id: 'close', label: t('install.understood') }],
    cancel: 'close',
  });
  if (choice === 'install') promptInstall();
}

/** Invito mostrato una sola volta, tornando al menu dopo la prima vittoria. */
export function inviteToInstall() {
  const won = Object.values(stats()).some((s) => s.won > 0);
  if (!won || settings().installAsked || !installMethod()) return;
  setSetting('installAsked', true);
  showInstall();
}
