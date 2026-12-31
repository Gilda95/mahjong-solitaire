import { t } from '../i18n/index.js';
import { h, icon } from './dom.js';

export function starRow(count) {
  return h('span', { class: 'stars', role: 'img', 'aria-label': t('won.stars', { n: count }) },
    [1, 2, 3].map((n) => {
      const star = icon('star');
      star.classList.toggle('on', n <= count);
      return star;
    }));
}
