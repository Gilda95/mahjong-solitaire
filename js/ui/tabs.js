import { h, icon } from './dom.js';

/** Schede: options = [{ id, label, locked? }]. */
export function tabs(options, selected, onselect) {
  return h('div', { class: 'tabs' }, options.map(({ id, label, locked }) => h('button', {
    type: 'button',
    'aria-pressed': String(id === selected),
    onclick: () => onselect(id),
  }, locked ? icon('lock') : null, label)));
}
