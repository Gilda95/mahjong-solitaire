import { t } from '../i18n/index.js';
import { goHome } from './router.js';

/** Crea un elemento: h('button', { class: 'x', onclick: fn }, ...figli). */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2), value);
    else el.setAttribute(name, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined));
  return el;
}

const paths = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  undo: '<path d="M4 9h10a5.5 5.5 0 010 11H9M4 9l5-5M4 9l5 5"/>',
  hint: '<path d="M9 18h6M10 21h4M12 3a6.5 6.5 0 00-4 11.6c.7.6 1 1.4 1 2.4h6c0-1 .3-1.8 1-2.4A6.5 6.5 0 0012 3z"/>',
  shuffle: '<path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.8 0 3-1.200 4-2.900M13.5 9.900c1-1.700 2.200-2.900 4-2.900H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  tiles: '<rect x="4" y="7" width="9" height="13" rx="1.8"/><path d="M8 4h9.5A1.5 1.5 0 0119 5.5V17"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  chart: '<path d="M5 20v-7M12 20V4M19 20v-10"/>',
  settings: '<path d="M4 7h8M17 7h3M4 17h3M12 17h8"/><circle cx="14.5" cy="7" r="2.5"/><circle cx="9.5" cy="17" r="2.5"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  trophy: '<path d="M8 4h8v6a4 4 0 01-8 0zM8 6H4.500c0 3 1.200 4.800 3.700 5M16 6h3.500c0 3-1.200 4.800-3.700 5M12 14v3.500M8 20h8M9.500 20c0-1.600 1-2.500 2.500-2.500s2.500.9 2.500 2.500"/>',
  person: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  star: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.5l6.300-.8z"/>',
};

export function icon(name) {
  const box = h('span', { class: `icon icon-${name}`, 'aria-hidden': 'true' });
  box.innerHTML = `<svg viewBox="0 0 24 24">${paths[name]}</svg>`;
  return box;
}

/** Intestazione con pulsante Indietro, che di norma torna al menu. */
export function header(title, subtitle, onback = goHome) {
  return h('header', { class: 'topbar' },
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('back'), onclick: onback }, icon('back')),
    h('div', {}, h('h1', {}, title), subtitle ? h('p', { class: 'pairs' }, subtitle) : null));
}

export function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
