import { t } from '../../i18n/index.js';
import { setSetting, settings } from '../../services/storage.js';
import { h, icon } from '../dom.js';
import { goHome } from '../router.js';

function toggle(name) {
  const input = h('input', {
    type: 'checkbox',
    role: 'switch',
    checked: settings()[name],
    onchange: () => setSetting(name, input.checked),
  });
  return h('label', { class: 'row' }, h('span', {}, t(`settings.${name}`)), input);
}

export function settingsScreen() {
  return {
    el: h('main', { class: 'screen settings' },
      h('header', { class: 'topbar' },
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('back'), onclick: goHome }, icon('back')),
        h('h1', {}, t('menu.settings'))),
      h('section', { class: 'panel' },
        toggle('dimBlocked'),
        toggle('showIndex'),
        toggle('showTimer'),
        h('div', { class: 'row muted' }, h('span', {}, t('settings.themes')), h('small', {}, t('soon'))))),
  };
}
