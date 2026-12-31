// Stato e regole di una partita. Nessuna dipendenza da DOM, grafica o temi.

import { buildGraph, freeTiles, isFree } from './board.js';
import { reshuffle } from './generator.js';
import { solve } from './solver.js';

export const SLOTS = 4;

export class Game {
  constructor({ tiles, faces, seed = '', maxWaiting = 1, slots = SLOTS }) {
    this.tiles = tiles;
    this.graph = buildGraph(tiles);
    this.faces = faces;
    this.seed = seed;
    this.maxWaiting = maxWaiting;
    this.present = tiles.map(() => true);
    this.tray = Array(slots).fill(null);
    this.history = [];
    this.status = 'playing'; // 'playing' | 'won' | 'lost'
    this.counters = { moves: 0, undos: 0, hints: 0, shuffles: 0 };
  }

  /** Stato completo, pronto per JSON. */
  toJSON() {
    const symbols = (faces) => faces.map((f) => f.symbol);
    return {
      seed: this.seed,
      faces: symbols(this.faces),
      removed: this.present.flatMap((on, id) => (on ? [] : [id])),
      tray: this.tray,
      history: this.history.map((e) => (e.faces ? { ...e, faces: symbols(e.faces) } : e)),
      status: this.status,
      counters: this.counters,
    };
  }

  /** Applica uno stato salvato; false se non è compatibile col tabellone. */
  restore(saved, symbolCount) {
    const total = this.tiles.length;
    const toFaces = (list) => list.map((symbol) => ({ symbol }));
    const validFaces = (list) => list.length === total
      && list.every((s) => Number.isInteger(s) && s >= 0 && s < symbolCount);
    try {
      if (!validFaces(saved.faces) || saved.tray.length !== this.tray.length) return false;
      if (saved.history.some((e) => e.faces && !validFaces(e.faces))) return false;
      this.present = this.tiles.map(({ id }) => !saved.removed.includes(id));
      this.faces = toFaces(saved.faces);
      this.tray = [...saved.tray];
      this.history = saved.history.map((e) => (e.faces ? { ...e, faces: toFaces(e.faces) } : e));
      this.status = saved.status;
      this.seed = saved.seed;
      this.counters = { ...this.counters, ...saved.counters };
      return true;
    } catch {
      return false;
    }
  }

  isFree(id) {
    return isFree(this.graph, this.present, id);
  }

  freeTiles() {
    return freeTiles(this.graph, this.present);
  }

  get trayIds() {
    return this.tray.filter((id) => id !== null);
  }

  /** Coppie ancora da completare, comprese quelle iniziate negli slot. */
  get pairsLeft() {
    return (this.present.filter(Boolean).length + this.trayIds.length) / 2;
  }

  get canUndo() {
    return this.history.length > 0 && this.status !== 'won';
  }

  get canShuffle() {
    return this.status !== 'won' && this.present.some(Boolean);
  }

  /** Raccoglie una tessera. Esito: { type: 'blocked'|'held'|'matched', ... } */
  pick(id) {
    if (this.status !== 'playing' || !this.isFree(id)) return { type: 'blocked', id };
    const { symbol } = this.faces[id];
    this.history.push({ type: 'pick', id, tray: [...this.tray] });
    this.counters.moves++;
    this.present[id] = false;

    const mateSlot = this.tray.findIndex((t) => t !== null && this.faces[t].symbol === symbol);
    if (mateSlot >= 0) {
      const mate = this.tray[mateSlot];
      this.tray[mateSlot] = null;
      if (!this.present.some(Boolean) && !this.trayIds.length) this.status = 'won';
      return { type: 'matched', id, mate, slot: mateSlot };
    }
    const slot = this.tray.indexOf(null);
    this.tray[slot] = id;
    if (!this.tray.includes(null)) this.status = 'lost';
    return { type: 'held', id, slot };
  }

  #revert() {
    const last = this.history.pop();
    this.tray = last.tray;
    if (last.type === 'pick') this.present[last.id] = true;
    else this.faces = last.faces;
    this.status = 'playing';
  }

  undo() {
    if (!this.canUndo) return false;
    this.#revert();
    this.counters.undos++;
    return true;
  }

  /**
   * Rimescola le tessere sul tabellone. Dopo una sconfitta, l'ultima tessera
   * raccolta torna prima sul tabellone per liberare uno slot.
   */
  shuffle() {
    if (!this.canShuffle) return false;
    if (this.status === 'lost') this.#revert();
    this.counters.shuffles++;
    const { faces } = reshuffle({
      graph: this.graph,
      present: this.present,
      faces: this.faces,
      trayIds: this.trayIds,
      maxWaiting: this.maxWaiting,
      seed: `${this.seed}/shuffle/${this.counters.shuffles}/${this.counters.moves}`,
    });
    this.history.push({ type: 'shuffle', faces: this.faces, tray: [...this.tray] });
    this.faces = faces;
    return true;
  }

  solve(budget) {
    return solve({
      graph: this.graph,
      faces: this.faces,
      present: this.present,
      traySymbols: this.trayIds.map((id) => this.faces[id].symbol),
      slots: this.tray.length,
      budget,
    });
  }

  /**
   * Suggerisce le prossime tessere da toccare: { status, tiles }.
   * Con status 'solved' il suggerimento porta con certezza verso una vittoria.
   */
  hint() {
    if (this.status !== 'playing') return { status: 'unsolvable', tiles: [] };
    const result = this.solve();
    let tiles = [];
    if (result.status === 'solved') {
      const [first, second] = result.moves;
      tiles = [first];
      const same = second !== undefined
        && this.faces[first].symbol === this.faces[second].symbol
        && this.isFree(second);
      if (same) tiles.push(second);
    } else if (result.status === 'unknown') {
      tiles = this.#visiblePair();
    }
    if (tiles.length) this.counters.hints++;
    return { status: result.status, tiles };
  }

  #visiblePair() {
    const free = this.freeTiles();
    const held = this.trayIds.map((id) => this.faces[id].symbol);
    const closing = free.find((id) => held.includes(this.faces[id].symbol));
    if (closing !== undefined) return [closing];
    if (held.length > this.tray.length - 2) return [];
    for (const a of free) {
      const b = free.find((o) => o > a && this.faces[o].symbol === this.faces[a].symbol);
      if (b !== undefined) return [a, b];
    }
    return [];
  }
}
