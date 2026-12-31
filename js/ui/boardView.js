// Disegna tabellone e slot e ne anima i cambiamenti. Non conosce le regole:
// legge lo stato da Game e segnala i tocchi tramite onPick.

import { t } from '../i18n/index.js';
import { hapticLayer } from '../services/haptics.js';
import { h } from './dom.js';
import { fitBoard } from './fit.js';
import { createTile } from './tileView.js';

const FLY_MS = 210;
const POP_MS = 240;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ms = (value) => (reduced.matches ? 1 : value);

export class BoardView {
  constructor({ game, collection, onPick }) {
    this.game = game;
    this.collection = collection;
    this.board = h('div', { class: 'board', role: 'group', 'aria-label': t('game.board') });
    this.slots = game.tray.map(() => h('div', { class: 'slot' }));
    this.tray = h('div', { class: 'tray', role: 'group', 'aria-label': t('game.tray') }, this.slots);
    this.fx = h('div', { class: 'fx', 'aria-hidden': 'true' });
    this.tiles = [];
    this.board.addEventListener('click', (e) => {
      const el = e.target.closest('.tile');
      if (el) onPick(Number(el.dataset.id));
    });
    this.resizer = new ResizeObserver(() => this.layout());
    this.resizer.observe(this.board);
    this.build();
  }

  destroy() {
    this.resizer.disconnect();
  }

  #face(id) {
    return this.collection.face(this.game.faces[id]);
  }

  /** Ricrea le tessere: a inizio partita e dopo un rimescolamento. */
  build() {
    this.tiles = this.game.tiles.map(({ id, x, y, z }) => {
      const el = createTile(this.#face(id), 'button');
      el.append(hapticLayer() ?? '');
      el.dataset.id = id;
      el.style.zIndex = z * 100 + x + y;
      return el;
    });
    this.board.replaceChildren(...this.tiles);
    this.layout();
    this.sync();
  }

  /** Le tessere si posano uno strato alla volta. Si può già giocare. */
  deal() {
    if (reduced.matches) return;
    this.game.tiles.forEach(({ x, y, z }, id) => {
      if (!this.game.present[id]) return;
      this.tiles[id].animate([
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 200, delay: z * 70 + (x + y) * 5, easing: 'ease-out', fill: 'backwards' });
    });
  }

  layout() {
    const { clientWidth, clientHeight } = this.board;
    if (!clientWidth || !clientHeight) return;
    const fit = fitBoard(this.game.tiles, clientWidth, clientHeight);
    this.board.style.setProperty('--tile-w', `${fit.width}px`);
    this.game.tiles.forEach((tile, id) => {
      const { x, y } = fit.position(tile);
      this.tiles[id].style.left = `${x}px`;
      this.tiles[id].style.top = `${y}px`;
    });
  }

  /** Allinea la vista allo stato, interrompendo eventuali animazioni. */
  sync() {
    this.fx.replaceChildren();
    this.refresh();
    this.slots.forEach((slot, i) => {
      const id = this.game.tray[i];
      slot.replaceChildren(...(id === null ? [] : [this.#trayTile(id)]));
    });
  }

  refresh() {
    this.tiles.forEach((el, id) => {
      const present = this.game.present[id];
      const free = this.game.isFree(id);
      el.hidden = !present;
      el.classList.remove('hint');
      el.classList.toggle('blocked', present && !free);
      el.setAttribute('aria-disabled', String(!free));
      el.setAttribute('aria-label', t('game.tile', {
        name: this.#face(id).label,
        state: t(free ? 'game.free' : 'game.blocked'),
      }));
    });
  }

  #trayTile(id) {
    const el = createTile(this.#face(id));
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', this.#face(id).label);
    return el;
  }

  shake(id) {
    this.tiles[id].animate(
      [0, -3, 3, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: ms(200) },
    );
  }

  hint(ids) {
    this.refresh();
    ids.forEach((id) => this.tiles[id].classList.add('hint'));
  }

  /** Anima la raccolta già avvenuta nello stato; `result` viene da pick(). */
  async animatePick(result) {
    const { id, type, slot } = result;
    const from = this.tiles[id].getBoundingClientRect();
    this.refresh();
    const target = this.slots[slot];
    const to = target.getBoundingClientRect();

    const flyer = this.#ghost(id, to);
    let landed = null;
    let mate = null;
    if (type === 'held') {
      landed = this.#trayTile(id);
      landed.style.visibility = 'hidden';
      target.replaceChildren(landed);
    } else {
      target.replaceChildren();
      mate = this.#ghost(result.mate, to);
      this.fx.append(mate);
    }
    this.fx.append(flyer);

    const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
    await flyer.animate([{ transform: start }, { transform: 'none' }], {
      duration: ms(FLY_MS), easing: 'cubic-bezier(.3,.7,.3,1)',
    }).finished.catch(() => {});

    if (landed) {
      landed.style.visibility = '';
      flyer.remove();
      return;
    }
    if (!flyer.isConnected) return; // annullato nel frattempo
    const pop = (el, dx) => el.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translateX(${dx}px) scale(1.08)`, opacity: 1, offset: 0.4 },
      { transform: `translateX(${dx}px) scale(.7)`, opacity: 0 },
    ], { duration: ms(POP_MS), easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
    await Promise.all([pop(mate, -to.width * 0.3), pop(flyer, to.width * 0.3)]);
    flyer.remove();
    mate.remove();
  }

  #ghost(id, rect) {
    const el = createTile(this.#face(id));
    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.style.setProperty('--tile-w', `${rect.width}px`);
    return el;
  }
}
