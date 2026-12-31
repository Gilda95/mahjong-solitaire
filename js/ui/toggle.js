import { t } from '../i18n/index.js';
import { applyHaptics, hapticLayer } from '../services/haptics.js';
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
      if (name === 'haptics') applyHaptics();
      onchange?.();
    },
  });
  // La riga Vibrazione vibra sempre, così si sente subito che cosa si attiva.
  const layer = name === 'haptics' ? hapticLayer() : null;
  layer?.classList.add('always');
  layer?.addEventListener('click', () => input.click());
  return h('label', { class: 'row' }, h('span', {}, t(`settings.${name}`)), input, layer);
}
