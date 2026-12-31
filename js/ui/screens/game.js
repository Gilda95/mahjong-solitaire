import { starsFor } from '../../core/scoring.js';
import { createGame, newDealSeed } from '../../core/session.js';
import { t } from '../../i18n/index.js';
import { levelNumber, nextLevel } from '../../services/progress.js';
import {
  clearGame, loadGame, recordStart, recordWin, saveGame, settings,
} from '../../services/storage.js';
import { BoardView } from '../boardView.js';
import { closeDialog, openDialog } from '../dialog.js';
import { formatTime, h, icon } from '../dom.js';
import { goHome, openScreen } from '../router.js';
import { starRow } from '../stars.js';

/** Cronometro che si ferma in pausa e quando la pagina non è visibile. */
class Stopwatch {
  #total;
  #since = null;

  constructor(total = 0) {
    this.#total = total;
  }

  start() {
    this.#since ??= performance.now();
  }

  stop() {
    this.#total = this.elapsed;
    this.#since = null;
  }

  get elapsed() {
    return this.#total + (this.#since === null ? 0 : performance.now() - this.#since);
  }
}

export function gameScreen(app, { level }) {
  const { collection } = app;
  let game;
  let view;
  let clock;
  let busy = false; // finestra aperta o partita conclusa
  let toastTimer;

  const pairs = h('span', { class: 'pairs' });
  const timer = h('span', { class: 'timer', hidden: !settings().showTimer });
  const stage = h('div', { class: 'stage' });
  const trayBox = h('div', { class: 'tray-box' });
  const toast = h('p', { class: 'toast', role: 'status' });

  const tool = (name, onclick) => h('button', { class: 'tool', type: 'button', onclick },
    icon(name), h('span', {}, t(`game.${name}`)));
  const undoBtn = tool('undo', undo);
  const hintBtn = tool('hint', hint);
  const shuffleBtn = tool('shuffle', askShuffle);

  const el = h('main', { class: 'screen game' },
    h('header', { class: 'topbar' },
      h('div', { class: 'level-info' }, h('h1', {}, t('levels.name', { n: levelNumber(level), name: level.name })), pairs),
      timer,
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('game.pause'), onclick: pause }, icon('pause'))),
    stage,
    h('div', { class: 'controls' }, trayBox, h('div', { class: 'toolbar' }, undoBtn, hintBtn, shuffleBtn)),
    toast);
  el.classList.toggle('no-dim', !settings().dimBlocked);
  el.classList.toggle('no-index', !settings().showIndex);

  const ticker = setInterval(() => { timer.textContent = formatTime(clock.elapsed); }, 250);
  const onVisibility = () => {
    if (document.hidden) {
      clock.stop();
      persist();
    } else if (!busy) clock.start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  /** Salva la partita in corso; prima della prima mossa non c'è nulla da salvare. */
  function persist() {
    if (game.status !== 'won' && game.counters.moves > 0) {
      saveGame(level.id, { ...game.toJSON(), elapsed: clock.elapsed });
    }
  }

  /** Riprende la partita salvata del livello, se c'è. */
  function open() {
    const saved = loadGame(level.id);
    const resumed = createGame(level, collection.size);
    if (saved && resumed.restore(saved, collection.size)) start(resumed, saved.elapsed);
    else start();
    if (game.status === 'lost') showLoss();
  }

  const restart = () => reset(game.seed);
  const newDeal = () => reset(newDealSeed(level, Date.now()));

  function reset(seed) {
    clearGame(level.id);
    start(createGame({ ...level, seed }, collection.size));
  }

  function start(newGame = createGame(level, collection.size), elapsed = 0) {
    view?.destroy();
    game = newGame;
    clock = new Stopwatch(elapsed);
    view = new BoardView({ game, collection, onPick: pick });
    stage.replaceChildren(view.board);
    trayBox.replaceChildren(view.tray, view.fx);
    timer.textContent = formatTime(elapsed);
    busy = false;
    clock.start();
    update();
  }

  function update() {
    pairs.textContent = t('game.pairs', { n: game.pairsLeft });
    undoBtn.disabled = !game.canUndo;
    shuffleBtn.disabled = !game.canShuffle;
  }

  function say(text) {
    clearTimeout(toastTimer);
    toast.textContent = text;
    toast.classList.toggle('show', Boolean(text));
    if (text) toastTimer = setTimeout(() => say(''), 2800);
  }

  async function pick(id) {
    if (busy) return;
    const result = game.pick(id);
    if (result.type === 'blocked') {
      view.shake(id);
      return;
    }
    if (game.counters.moves === 1) recordStart();
    say('');
    update();
    const over = game.status !== 'playing';
    if (over) {
      busy = true;
      clock.stop();
    }
    // La vittoria si salva subito: chiudere l'app durante l'animazione non la perde.
    const stars = starsFor(game.counters);
    if (game.status === 'won') {
      recordWin(level.id, { stars, time: clock.elapsed });
      clearGame(level.id);
    } else persist();
    await view.animatePick(result);
    if (over && el.isConnected) (game.status === 'won' ? showWin(stars) : showLoss());
  }

  function undo() {
    if (busy || !game.undo()) return;
    say('');
    view.sync();
    update();
    persist();
  }

  function hint() {
    if (busy) return;
    const { status, tiles } = game.hint();
    view.hint(tiles);
    persist();
    if (!tiles.length) say(t(status === 'unsolvable' ? 'game.hintUnsolvable' : 'game.hintFull'));
  }

  function shuffle() {
    game.shuffle();
    say('');
    view.build();
    update();
    persist();
  }

  /** Mostra una finestra fermando il gioco; riprende se la partita continua. */
  async function ask(options, handlers) {
    busy = true;
    clock.stop();
    const choice = await openDialog(options);
    if (!el.isConnected) return;
    handlers[choice]?.();
    if (!['resume', 'no', 'undo', 'shuffle'].includes(choice)) return;
    busy = false;
    if (!document.hidden) clock.start();
  }

  function pause() {
    if (busy) return;
    ask({
      title: t('pause.title'),
      actions: [
        { id: 'resume', label: t('pause.resume') },
        { id: 'restart', label: t('pause.restart') },
        { id: 'newDeal', label: t('pause.newDeal') },
        { id: 'menu', label: t('pause.menu') },
      ],
      cancel: 'resume',
    }, { restart, newDeal, menu: goHome });
  }

  function askShuffle() {
    if (busy) return;
    ask({
      title: t('shuffle.title'),
      body: [h('p', {}, t('shuffle.text'))],
      actions: [
        { id: 'shuffle', label: t('shuffle.confirm') },
        { id: 'no', label: t('shuffle.cancel') },
      ],
      cancel: 'no',
    }, { shuffle });
  }

  function showLoss() {
    ask({
      title: t('lost.title'),
      body: [h('p', {}, t('lost.text'))],
      actions: [
        { id: 'undo', label: t('lost.undo') },
        { id: 'shuffle', label: t('lost.shuffle') },
        { id: 'restart', label: t('pause.restart') },
        { id: 'menu', label: t('pause.menu') },
      ],
      cancel: 'menu',
    }, {
      undo: () => { busy = false; undo(); },
      shuffle,
      restart,
      menu: goHome,
    });
  }

  function showWin(stars) {
    const { moves, undos, hints, shuffles } = game.counters;
    const next = nextLevel(level);
    const rows = [
      ['time', formatTime(clock.elapsed)],
      ['moves', moves],
      ['undos', undos],
      ['hints', hints],
      ['shuffles', shuffles],
    ];
    ask({
      title: t('won.title'),
      body: [
        starRow(stars),
        h('dl', { class: 'summary' }, rows.map(([key, value]) => h('div', {},
          h('dt', {}, t(`won.${key}`)), h('dd', {}, String(value))))),
      ],
      actions: [
        ...(next ? [{ id: 'next', label: t('won.next') }] : []),
        { id: 'restart', label: t('won.replay') },
        { id: 'newDeal', label: t('pause.newDeal') },
        { id: 'menu', label: t('pause.menu') },
      ],
      cancel: 'menu',
    }, {
      next: () => openScreen('game', { level: next }), restart, newDeal, menu: goHome,
    });
  }

  return {
    el,
    onShow: open,
    onBack() {
      // Con una finestra aperta Indietro la annulla, altrimenti mette in pausa.
      if (!closeDialog()) pause();
      return true;
    },
    destroy() {
      persist();
      clearInterval(ticker);
      clearTimeout(toastTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      view?.destroy();
    },
  };
}
