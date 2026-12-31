import { currentPicture } from '../services/pictures.js';
import { h, icon } from './dom.js';

/** Immagine rotonda; le tessere hanno lo sfondo avorio. Senza immagine, una sagoma. */
export function avatarView(picture = currentPicture()) {
  if (!picture) return h('span', { class: 'avatar avatar-empty', 'aria-hidden': 'true' }, icon('person'));
  return h('span', { class: `avatar${picture.tile ? ' avatar-tile' : ''}`, 'aria-hidden': 'true' },
    h('img', { src: picture.src, alt: '', draggable: 'false' }));
}
