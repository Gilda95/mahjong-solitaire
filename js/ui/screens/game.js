import { addDays, dateKey } from '../../core/dates.js';
import { TIME_STAR_RULES, starsFor, starsForTime } from '../../core/scoring.js';
import { createGame, newDealSeed } from '../../core/session.js';
import { PENALTY, penaltyMs } from '../../core/timing.js';
import { tiers } from '../../data/levels.js';
import { t } from '../../i18n/index.js';
import { missingFor, nextMatch } from '../../services/matches.js';
import {
  clearGame, dailyRecord, levelRecord, loadGame, recordFeat, recordStart, recordWin, saveGame, settings, timedRecord,
} from '../../services/storage.js';
import { checkAchievements } from '../../services/achievements.js';
import { hapticLayer, hapticsAvailable, vibrate } from '../../services/haptics.js';
import { play } from '../../services/sound.js';
import { BoardView } from '../boardView.js';
import { closeDialog, openDialog } from '../dialog.js';
import { formatTime, h, icon } from '../dom.js';
import { goHome, openScreen } from '../router.js';
import { starRow } from '../stars.js';
import { toggle } from '../toggle.js';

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

const LOW_TIME = 15000;

/** Risposta a un'azione: suono e vibrazione, secondo le impostazioni. */
function feedback(name) {
  play(name);
  vibrate(name);
}

const bestOf = { classic: levelRecord, timed: timedRecord, daily: dailyRecord };

export function gameScreen(app, { match }) {
  const { collection } = app;
  const { key, mode, id: recordId, level, limitMs } = match;
  const timed = mode === 'timed';
  let game;
  let view;
  let clock;
  let busy = false; // finestra aperta o partita conclusa
  let startedOn; // giorno d'inizio, per la serie delle sfide giornaliere
  let toastTimer;

  const pairs = h('span', { class: 'pairs' });
  const timer = h('span', { class: 'timer' });
  if (timed) timer.setAttribute('aria-label', t('game.timeLeft'));
  const stage = h('div', { class: 'stage' });
  const trayBox = h('div', { class: 'tray-box' });
  const toast = h('p', { class: 'toast', role: 'status' });

  const tool = (name, onclick) => h('button', { class: 'tool', type: 'button', onclick },
    icon(name), h('span', {}, t(`game.${name}`)), hapticLayer());
  const undoBtn = tool('undo', undo);
  const hintBtn = tool('hint', hint);
  const shuffleBtn = tool('shuffle', askShuffle);

  const el = h('main', { class: 'screen game' },
    h('header', { class: 'topbar' },
      h('div', { class: 'level-info' }, h('h1', {}, match.title), pairs),
      timer,
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('game.settings'), onclick: openSettings }, icon('settings')),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('game.pause'), onclick: pause }, icon('pause'))),
    stage,
    h('div', { class: 'controls' }, trayBox, h('div', { class: 'toolbar' }, undoBtn, hintBtn, shuffleBtn)),
    toast);

  function applySettings() {
    const { dimBlocked, showIndex, showTimer } = settings();
    el.classList.toggle('no-dim', !dimBlocked);
    el.classList.toggle('no-index', !showIndex);
    timer.hidden = !timed && !showTimer;
  }
  applySettings();

  /** Tempo di gioco; a tempo comprende le penalità degli aiuti. */
  const elapsed = () => clock.elapsed + (timed ? penaltyMs(game.counters) : 0);

  function showTime() {
    if (!timed) {
      timer.textContent = formatTime(elapsed());
      return;
    }
    const left = Math.max(0, limitMs - elapsed());
    timer.textContent = formatTime(Math.ceil(left / 1000) * 1000);
    timer.classList.toggle('low', left <= LOW_TIME);
  }

  /** Aggiorna il tempo e chiude la partita quando è scaduto. */
  function tick() {
    showTime();
    if (!timed || busy || elapsed() < limitMs) return false;
    clearGame(key);
    showTimeout();
    return true;
  }
  const ticker = setInterval(tick, 200);
  const onVisibility = () => {
    if (document.hidden) {
      clock.stop();
      persist();
      if (timed) pause(); // al ritorno si riparte solo quando si è pronti
    } else if (!busy) clock.start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  /** Salva la partita in corso; prima della prima mossa non c'è nulla da salvare. */
  function persist() {
    const expired = timed && elapsed() >= limitMs;
    if (game.status !== 'won' && game.counters.moves > 0 && !expired) {
      saveGame(key, { ...game.toJSON(), elapsed: clock.elapsed, startedOn });
    }
  }

  /** Riprende la partita salvata, se c'è. */
  function open() {
    const saved = loadGame(key);
    const resumed = createGame(level, collection.size);
    if (saved && resumed.restore(saved, collection.size)) {
      start(resumed, saved.elapsed, saved.startedOn);
      if (game.status === 'lost') showLoss();
      else if (timed) pause();
    } else start();
  }

  const restart = () => reset(game.seed);
  const newDeal = () => reset(newDealSeed(level, Date.now()));

  function reset(seed) {
    clearGame(key);
    start(createGame({ ...level, seed }, collection.size));
  }

  function start(newGame = createGame(level, collection.size), played = 0, since = dateKey()) {
    view?.destroy();
    game = newGame;
    clock = new Stopwatch(played);
    startedOn = since;
    el.classList.remove('blurred');
    view = new BoardView({ game, collection, onPick: pick });
    stage.replaceChildren(view.board);
    trayBox.replaceChildren(view.tray, view.fx);
    view.deal();
    busy = false;
    showTime();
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

  /** Sfida completata nel giorno giusto, o iniziata allora e finita dopo mezzanotte. */
  function isOnTime() {
    const today = dateKey();
    return recordId === today || (startedOn === recordId && today === addDays(recordId, 1));
  }

  async function pick(id) {
    if (busy || tick()) return;
    const result = game.pick(id);
    if (result.type === 'blocked') {
      feedback('blocked');
      view.shake(id);
      return;
    }
    if (game.counters.moves === 1) recordStart(mode, match.tier?.id);
    feedback(result.type === 'held' ? 'pick' : 'match');
    say('');
    update();
    const over = game.status !== 'playing';
    if (over) {
      busy = true;
      clock.stop();
    }
    // La vittoria si salva subito: chiudere l'app durante l'animazione non la perde.
    const time = elapsed();
    const stars = timed ? starsForTime(time, limitMs) : starsFor(game.counters);
    let improved = false;
    let opened; // blocco aperto da questa vittoria
    let earned; // obiettivi raggiunti con questa vittoria
    if (game.status === 'won') {
      const closed = mode === 'daily' ? [] : tiers.filter((x) => missingFor(mode, x));
      improved = recordWin(mode, recordId, {
        bestTime: time,
        stars: timed ? undefined : stars, // a tempo si ricavano dal miglior tempo
        onTime: mode === 'daily' ? isOnTime() : undefined,
      });
      opened = closed.find((x) => !missingFor(mode, x));
      const { undos, hints, shuffles } = game.counters;
      if (undos + hints + shuffles === 0) recordFeat('noAids');
      earned = checkAchievements();
      clearGame(key);
    } else persist();
    await view.animatePick(result);
    if (over && el.isConnected) (game.status === 'won' ? showWin({ stars, time, improved, opened, earned }) : showLoss());
  }

  const sayPenalty = (kind) => {
    showTime();
    say(timed ? t('game.penalty', { n: PENALTY[kind] }) : '');
  };

  function undo() {
    if (busy || tick() || !game.undo()) return;
    sayPenalty('undos');
    feedback('pick');
    view.sync();
    update();
    persist();
  }

  function hint() {
    if (busy || tick()) return;
    const { status, tiles } = game.hint();
    view.hint(tiles);
    persist();
    if (tiles.length) sayPenalty('hints');
    else say(t(status === 'unsolvable' ? 'game.hintUnsolvable' : 'game.hintFull'));
  }

  function shuffle() {
    game.shuffle();
    sayPenalty('shuffles');
    feedback('shuffle');
    view.build();
    view.deal();
    update();
    persist();
  }

  /**
   * Mostra una finestra fermando il gioco; riprende se la partita continua.
   * `blur` sfoca le tessere, così a gioco fermo non si può studiarle.
   */
  async function ask({ blur = timed, ...options }, handlers) {
    busy = true;
    clock.stop();
    el.classList.toggle('blurred', blur);
    const choice = await openDialog(options);
    if (!el.isConnected) return;
    handlers[choice]?.();
    if (!['resume', 'no', 'undo', 'shuffle'].includes(choice)) return;
    busy = false;
    el.classList.remove('blurred');
    if (!document.hidden) clock.start();
  }

  // La distribuzione cambia solo in classica: altrove i tempi devono essere confrontabili.
  const newDealAction = mode === 'classic' ? [{ id: 'newDeal', label: t('pause.newDeal') }] : [];

  function pause() {
    if (busy) return;
    ask({
      blur: true,
      title: t('pause.title'),
      actions: [
        { id: 'resume', label: t('pause.resume') },
        { id: 'restart', label: t('pause.restart') },
        ...newDealAction,
        { id: 'menu', label: t('pause.menu') },
      ],
      cancel: 'resume',
    }, { restart, newDeal, menu: goHome });
  }

  function openSettings() {
    if (busy) return;
    const names = ['dimBlocked', 'showIndex', ...(timed ? [] : ['showTimer']), 'sounds', ...(hapticsAvailable ? ['haptics'] : [])];
    ask({
      blur: true,
      title: t('game.settings'),
      body: [h('div', { class: 'dialog-rows' }, names.map((name) => toggle(name, applySettings)))],
      actions: [{ id: 'resume', label: t('pause.resume') }],
      cancel: 'resume',
    }, {});
  }

  function askShuffle() {
    if (busy || tick()) return;
    ask({
      title: t('shuffle.title'),
      body: [h('p', {}, timed
        ? t('shuffle.timed', { n: PENALTY.shuffles })
        : t('shuffle.text'))],
      actions: [
        { id: 'shuffle', label: t('shuffle.confirm') },
        { id: 'no', label: t('shuffle.cancel') },
      ],
      cancel: 'no',
    }, { shuffle });
  }

  function showTimeout() {
    feedback('lose');
    ask({
      title: t('timeout.title'),
      body: [h('p', {}, t('timeout.text', { n: game.pairsLeft }))],
      actions: [
        { id: 'restart', label: t('timeout.retry') },
        { id: 'menu', label: t('pause.menu') },
      ],
      cancel: 'menu',
    }, { restart, menu: goHome });
  }

  function showLoss() {
    feedback('lose');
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

  function showWin({ stars, time, improved, opened, earned }) {
    const { moves, undos, hints, shuffles } = game.counters;
    const next = nextMatch(match);
    feedback('win');
    const rows = [
      ['time', formatTime(time)],
      ...(timed
        ? [['penalty', formatTime(penaltyMs(game.counters))], ['limit', formatTime(limitMs)],
          ['goal', formatTime(limitMs * TIME_STAR_RULES[0].share)]]
        : []),
      ['best', formatTime(bestOf[mode](recordId).bestTime)],
      ['moves', moves],
      ...(timed ? [] : [['undos', undos], ['hints', hints], ['shuffles', shuffles]]),
    ];
    ask({
      title: t(mode === 'daily' ? 'won.daily' : 'won.title'),
      body: [
        starRow(stars),
        opened ? h('p', { class: 'record' }, t('tier.unlocked', { tier: t(`tier.${opened.id}`) })) : null,
        earned.length ? h('p', { class: 'record' }, t(earned.length > 1 ? 'goals.earnedMany' : 'goals.earned', {
          n: earned.length,
          reward: earned.map(({ id }) => t(`goal.${id}.reward`)).join(', '),
        })) : null,
        improved ? h('p', { class: 'record' }, t('won.record')) : null,
        h('dl', { class: 'summary' }, rows.map(([name, value]) => h('div', {},
          h('dt', {}, t(`won.${name}`)), h('dd', {}, String(value))))),
      ].filter(Boolean),
      actions: [
        ...(next ? [{ id: 'next', label: t('won.next') }] : []),
        { id: 'restart', label: t('won.replay') },
        ...newDealAction,
        { id: 'menu', label: t('pause.menu') },
      ],
      cancel: 'menu',
    }, {
      next: () => openScreen('game', { match: next }), restart, newDeal, menu: goHome,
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
