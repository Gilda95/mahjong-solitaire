import { h } from './dom.js';

/** Elemento grafico di una tessera; la forma è in CSS, il simbolo nel tema. */
export function createTile(face, tag = 'div') {
  return h(tag, { class: 'tile', type: tag === 'button' ? 'button' : undefined },
    h('img', { src: face.src, alt: '', draggable: 'false' }),
    face.index ? h('span', { class: 'tile-index', 'aria-hidden': 'true' }, face.index) : null);
}
