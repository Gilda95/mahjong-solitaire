import { t } from '../i18n/index.js';
import { setSetting, settings } from '../services/storage.js';
import { h } from './dom.js';

/** Interruttore collegato a una preferenza, salvata a ogni modifica. */
export function toggle(name, onchange) {
  const input = h('input', {
    type: 'checkbox',
    role: 'switch',
    checked: settings()[name],
    onchange: () => {
      setSetting(name, input.checked);
      onchange?.();
    },
  });
  return h('label', { class: 'row' }, h('span', {}, t(`settings.${name}`)), input);
}
