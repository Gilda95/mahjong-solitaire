import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildGraph, freeTiles, isFree, parseLayout, validateLayout } from '../js/core/board.js';
import { createDeal } from '../js/core/generator.js';
import { Game } from '../js/core/game.js';
import { createRng } from '../js/core/rng.js';
import { starsFor } from '../js/core/scoring.js';
import { SYMBOL_COUNT, createGame } from '../js/core/session.js';
import { VERSION } from '../js/version.js';
import { layouts } from '../js/data/layouts.js';
import { levels } from '../js/data/levels.js';

// 144 tessere entro 8x8: il caso peggiore previsto per i livelli futuri.
const big = parseLayout({
  layers: [
    { rows: Array(8).fill('XXXXXXXX') },
    { rows: ['........', ...Array(6).fill('XXXXXXXX')] },
    { rows: ['........', '........', ...Array(4).fill('..XXXXX.')] },
    { rows: ['........', '........', '........', '...XXX..', '...XXX..', '...XX...'] },
    { rows: ['........', '........', '........', '...XX...', '...XX...'] },
  ],
});

const manual = (rows, symbols, extra = []) => new Game({
  tiles: parseLayout({ layers: [{ rows }, ...extra] }),
  faces: symbols.map((symbol) => ({ symbol })),
});
const all = (tiles) => tiles.map(() => true);

function assertConsistent(game) {
  const open = new Map();
  game.faces.forEach((f, id) => {
    if (game.present[id]) open.set(f.symbol, (open.get(f.symbol) ?? 0) + 1);
  });
  for (const id of game.trayIds) {
    open.set(game.faces[id].symbol, (open.get(game.faces[id].symbol) ?? 0) + 1);
  }
  for (const n of open.values()) assert.equal(n % 2, 0);
}

test('libera solo se scoperta e con un lato lungo libero', () => {
  const tiles = parseLayout({ layers: [{ rows: ['XXX'] }, { rows: ['X'] }] });
  const graph = buildGraph(tiles);
  const present = all(tiles);
  assert.equal(isFree(graph, present, 0), false, 'coperta');
  assert.equal(isFree(graph, present, 1), false, 'chiusa ai due lati');
  assert.equal(isFree(graph, present, 2), true);
  present[3] = false;
  assert.equal(isFree(graph, present, 0), true, 'scoperta');
  present[2] = false;
  assert.equal(isFree(graph, present, 1), true, 'lato destro liberato');
});

test('gli strati sfalsati di mezza tessera coprono e bloccano', () => {
  const over = parseLayout({ layers: [{ rows: ['XX', 'XX'] }, { rows: ['X'], dx: 1, dy: 1 }] });
  assert.deepEqual(freeTiles(buildGraph(over), all(over)), [4]);
  const side = [
    { id: 0, x: 2, y: 1, z: 0 },
    { id: 1, x: 0, y: 0, z: 0 },
    { id: 2, x: 4, y: 2, z: 0 },
  ];
  assert.equal(isFree(buildGraph(side), all(side), 0), false);
});

test('le tessere sopra e sotto, sullo stesso strato, non bloccano', () => {
  const tiles = parseLayout({ layers: [{ rows: ['X', 'X', 'X'] }] });
  assert.equal(isFree(buildGraph(tiles), all(tiles), 1), true);
});

test('una tessera bloccata non può essere raccolta', () => {
  const game = manual(['XXXX'], [1, 2, 2, 1]);
  assert.equal(game.pick(1).type, 'blocked');
  assert.equal(game.counters.moves, 0);
  assert.deepEqual(game.trayIds, []);
});

test('due simboli uguali spariscono e liberano gli slot, poi vittoria', () => {
  const game = manual(['XXXX'], [1, 2, 2, 1]);
  assert.equal(game.pick(0).type, 'held');
  assert.equal(game.pick(1).type, 'held');
  assert.equal(game.pick(2).type, 'matched');
  assert.deepEqual(game.trayIds, [0]);
  assert.equal(game.pick(3).type, 'matched');
  assert.equal(game.status, 'won');
  assert.equal(game.pick(3).type, 'blocked');
});

test('ogni simbolo ha una sola immagine: fiori e stagioni diversi non si abbinano', async () => {
  const file = new URL('../themes/tiles/traditional/collection.json', import.meta.url);
  const { symbols } = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(symbols.length, SYMBOL_COUNT);
  assert.equal(new Set(symbols.map((s) => s.image)).size, SYMBOL_COUNT);
  const at = (id) => symbols.findIndex((s) => s.id === id);
  const game = manual(['XXXX'], [at('flower-1'), at('flower-2'), at('flower-2'), at('flower-1')]);
  assert.equal(game.pick(0).type, 'held');
  assert.equal(game.pick(1).type, 'held', 'prugno e orchidea restano negli slot');
  assert.equal(game.pick(2).type, 'matched');
  assert.equal(game.pick(3).type, 'matched');
});

test('la quarta tessera spaiata fa perdere; la quarta che abbina no', () => {
  const rows = ['X', 'X', 'X', 'X', 'X', 'X', 'X', 'X'];
  const lost = manual(rows, [1, 2, 3, 4, 1, 2, 3, 4]);
  [0, 1, 2, 3].forEach((id) => lost.pick(id));
  assert.equal(lost.status, 'lost');
  assert.equal(lost.pick(4).type, 'blocked');
  assert.equal(lost.undo(), true);
  assert.equal(lost.status, 'playing');
  assert.equal(lost.pick(4).type, 'matched');
  assert.equal(lost.status, 'playing');
});

test('annulla riporta esattamente allo stato iniziale, anche dopo rimescola', () => {
  const game = createGame(levels[0]);
  const before = JSON.stringify([game.present, game.tray, game.faces]);
  const rng = createRng('undo');
  for (let i = 0; i < 20 && game.status === 'playing'; i++) {
    game.pick(rng.pick(game.freeTiles()));
    if (i === 4) game.shuffle();
  }
  while (game.canUndo) game.undo();
  assert.equal(JSON.stringify([game.present, game.tray, game.faces]), before);
});

test('la disposizione di prova da 144 tessere è valida', () => {
  assert.equal(big.length, 144);
  assert.deepEqual(validateLayout(big), []);
});

test('ogni livello è valido, risolvibile, e la soluzione vince nel motore', () => {
  for (const level of levels) {
    const tiles = parseLayout(layouts[level.layout]);
    assert.deepEqual(validateLayout(tiles), [], level.id);
    const deal = createDeal({ tiles, symbolCount: SYMBOL_COUNT, ...level });
    const game = createGame(level);
    assert.deepEqual(game.faces, deal.faces, 'distribuzione deterministica');
    deal.solution.forEach((id) => {
      assert.notEqual(game.pick(id).type, 'blocked');
      assert.ok(game.trayIds.length <= level.maxWaiting);
    });
    assert.equal(game.status, 'won', level.id);
    const solved = createGame(level).solve();
    assert.equal(solved.status, 'solved', 'conferma del risolutore indipendente');
    const replay = createGame(level);
    solved.moves.forEach((id) => replay.pick(id));
    assert.equal(replay.status, 'won');
  }
});

test('1000 tabelloni generati: tutti risolvibili, 4 copie per simbolo', () => {
  const small = parseLayout(layouts.pagoda);
  for (let i = 0; i < 1000; i++) {
    const tiles = i % 5 ? small : big;
    const maxWaiting = 1 + (i % 3);
    const { faces, solution } = createDeal({
      tiles, seed: `t${i}`, symbolCount: SYMBOL_COUNT, maxWaiting,
    });
    const game = new Game({ tiles, faces });
    solution.forEach((id) => game.pick(id));
    assert.equal(game.status, 'won');
    if (tiles.length === 48) {
      const count = new Map();
      faces.forEach((f) => count.set(f.symbol, (count.get(f.symbol) ?? 0) + 1));
      assert.ok([...count.values()].every((n) => n === 4));
    }
  }
});

test('meno illustrazioni che simboli: la soluzione resta valida', () => {
  const { faces, solution } = createDeal({ tiles: big, seed: 'm', symbolCount: SYMBOL_COUNT, maxWaiting: 3 });
  const merged = faces.map((f) => ({ ...f, symbol: f.symbol % 10 }));
  const game = new Game({ tiles: big, faces: merged });
  solution.forEach((id) => game.pick(id));
  assert.equal(game.status, 'won');
});

test('rimescola da qualsiasi posizione, anche persa, lascia un gioco risolvibile', () => {
  const rng = createRng('shuffle');
  let losses = 0;
  let unknown = 0;
  for (let i = 0; i < 300; i++) {
    const game = createGame({ ...levels[0], seed: `s${i}` });
    const steps = 1 + rng.int(40);
    for (let k = 0; k < steps && game.status === 'playing'; k++) {
      game.pick(rng.pick(game.freeTiles()));
    }
    if (!game.canShuffle) continue;
    if (game.status === 'lost') losses++;
    assert.equal(game.shuffle(), true);
    assert.equal(game.status, 'playing');
    assertConsistent(game);
    const { status, moves } = game.solve(20000);
    assert.notEqual(status, 'unsolvable');
    if (status === 'unknown') unknown++;
    else {
      moves.forEach((id) => game.pick(id));
      assert.equal(game.status, 'won');
    }
  }
  assert.ok(losses > 50, `sconfitte provate: ${losses}`);
  assert.ok(unknown < 10, `non risolti entro il budget: ${unknown}`);
});

test('seguire sempre i suggerimenti porta alla vittoria', () => {
  const game = createGame(levels[0]);
  while (game.status === 'playing') {
    const { tiles } = game.hint();
    assert.ok(tiles.length);
    tiles.forEach((id) => assert.notEqual(game.pick(id).type, 'blocked'));
  }
  assert.equal(game.status, 'won');
});

test('stelle: annullamenti e suggerimenti incidono', () => {
  const s = (undos, hints, shuffles) => starsFor({ undos, hints, shuffles });
  assert.equal(s(0, 0, 0), 3);
  assert.equal(s(2, 1, 0), 3);
  assert.equal(s(3, 1, 0), 2);
  assert.equal(s(0, 0, 1), 2);
  assert.equal(s(9, 0, 0), 1);
  assert.equal(s(0, 0, 2), 1);
});

test('la versione mostrata coincide con package.json', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(VERSION, pkg.version);
});
