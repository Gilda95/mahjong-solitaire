// Suoni sintetizzati al momento: nessun file da scaricare. L'audio nasce dal
// primo tocco, come richiesto dai browser dei telefoni.

import { settings } from './storage.js';

let ctx;
let out;

function wake() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return false;
  if (!ctx) {
    // Su iPhone: rispetta il tasto silenzioso e non ferma la musica in ascolto.
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    ctx = new Context();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
  }
  // Dopo una telefonata o un blocco schermo il contesto resta sospeso.
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return true;
}

/** Una nota percussiva: attacco immediato e coda che si spegne. */
function note(frequency, { at = 0, length = 0.12, volume = 0.3, type = 'sine', slide = 1 } = {}) {
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  osc.frequency.exponentialRampToValueAtTime(frequency * slide, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(out);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

const melody = (notes, step, options) => notes.forEach((f, i) => note(f, { ...options, at: i * step }));

const sounds = {
  pick() { // tessera appoggiata sul legno
    note(520, { length: 0.07, volume: 0.35, type: 'triangle', slide: 0.55 });
  },
  match() { // suona quando le due tessere si incontrano
    sounds.pick();
    note(784, { at: 0.2, length: 0.22, volume: 0.22 });
    note(1175, { at: 0.27, length: 0.3, volume: 0.2 });
  },
  blocked: () => note(150, { length: 0.09, volume: 0.35, type: 'triangle', slide: 0.7 }),
  shuffle: () => melody([420, 470, 390, 510, 440], 0.055, { length: 0.05, volume: 0.25, type: 'triangle', slide: 0.6 }),
  win: () => melody([523, 659, 784, 1047], 0.13, { length: 0.45, volume: 0.24 }),
  lose: () => melody([392, 311], 0.2, { length: 0.4, volume: 0.24 }),
};

export function play(name) {
  if (settings().sounds && wake()) sounds[name]();
}
