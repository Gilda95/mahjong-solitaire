// Difficoltà misurata: percentuale di vittorie di un giocatore ingenuo che
// abbina le coppie visibili e, se non ce ne sono, raccoglie una tessera a caso.

import { Game } from './game.js';
import { createRng } from './rng.js';

function playNaively(game, rng) {
  while (game.status === 'playing') {
    const free = game.freeTiles();
    const held = game.trayIds.map((id) => game.faces[id].symbol);
    const count = new Map();
    for (const id of free) {
      const { symbol } = game.faces[id];
      count.set(symbol, (count.get(symbol) ?? 0) + 1);
    }
    const rank = (id) => {
      const { symbol } = game.faces[id];
      if (held.includes(symbol)) return 0;
      return count.get(symbol) > 1 && held.length < game.tray.length - 1 ? 1 : 2;
    };
    const best = Math.min(...free.map(rank));
    game.pick(rng.pick(free.filter((id) => rank(id) === best)));
  }
  return game.status === 'won';
}

/** Quota di vittorie da 0 (difficilissimo) a 1 (facilissimo). */
export function naiveWinRate({ tiles, faces, games = 40 }) {
  let won = 0;
  for (let i = 0; i < games; i++) {
    if (playNaively(new Game({ tiles, faces }), createRng(`naive/${i}`))) won++;
  }
  return won / games;
}
