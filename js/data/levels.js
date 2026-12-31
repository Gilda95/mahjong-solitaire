// Livelli classici e a tempo, divisi per difficoltà. Per aggiungerne, ad
// esempio 10 difficili:
//
//   npm run tune -- --add 10 --tier hard --write
//
// Il comando crea tabelloni nuovi, ne misura la difficoltà e li scrive qui.
//
// Ogni blocco:
//   unlockAfter  livelli del blocco precedente da completare per aprirlo
//   target       difficoltà dal primo all'ultimo livello
//   size         numero di tessere dal primo all'ultimo livello generato
//
// Ogni livello:
//   id          non va mai cambiato: identifica i progressi salvati
//   layout      forma disegnata a mano (layouts.js), oppure
//   size        numero di tessere di un tabellone generato a partire dall'id
//   seed        distribuzione dei simboli, fissa per ogni livello
//   distinct    quanti simboli diversi: più sono, meno copie ha ciascuno
//   maxWaiting  tessere in attesa nella soluzione costruita (da 1 a 3)
//   target      difficoltà voluta, come quota di vittorie di un giocatore
//               ingenuo (vedi core/difficulty.js): 1 facile, 0 difficile

export const tiers = [
  {
    id: 'beginner',
    unlockAfter: 0,
    target: [0.98, 0.80],
    size: [48, 76],
    levels: [
      { id: 'c01', layout: 'pagoda', seed: 'c01-1', distinct: 12, maxWaiting: 1, target: 0.99 },
      { id: 'c02', layout: 'isole', seed: 'c02-0', distinct: 15, maxWaiting: 1, target: 0.99 },
      { id: 'c41', size: 50, seed: 'c41-1', distinct: 13, maxWaiting: 1, target: 0.96 },
      { id: 'c42', size: 52, seed: 'c42-42', distinct: 13, maxWaiting: 1, target: 0.96 },
      { id: 'c03', layout: 'croce', seed: 'c03-6', distinct: 15, maxWaiting: 1, target: 0.95 },
      { id: 'c43', size: 54, seed: 'c43-2', distinct: 14, maxWaiting: 1, target: 0.94 },
      { id: 'c44', size: 54, seed: 'c44-1', distinct: 14, maxWaiting: 1, target: 0.94 },
      { id: 'c45', size: 56, seed: 'c45-5', distinct: 14, maxWaiting: 1, target: 0.93 },
      { id: 'c46', size: 58, seed: 'c46-0', distinct: 15, maxWaiting: 1, target: 0.92 },
      { id: 'c04', layout: 'ponte', seed: 'c04-10', distinct: 13, maxWaiting: 1, target: 0.91 },
      { id: 'c47', size: 60, seed: 'c47-2', distinct: 15, maxWaiting: 1, target: 0.91 },
      { id: 'c48', size: 60, seed: 'c48-1', distinct: 15, maxWaiting: 1, target: 0.90 },
      { id: 'c49', size: 62, seed: 'c49-0', distinct: 16, maxWaiting: 1, target: 0.89 },
      { id: 'c50', size: 64, seed: 'c50-7', distinct: 16, maxWaiting: 1, target: 0.88 },
      { id: 'c51', size: 64, seed: 'c51-35', distinct: 16, maxWaiting: 1, target: 0.88 },
      { id: 'c05', layout: 'farfalla', seed: 'c05-4', distinct: 17, maxWaiting: 1, target: 0.87 },
      { id: 'c52', size: 66, seed: 'c52-15', distinct: 17, maxWaiting: 1, target: 0.86 },
      { id: 'c53', size: 68, seed: 'c53-11', distinct: 17, maxWaiting: 1, target: 0.85 },
      { id: 'c06', layout: 'anello', seed: 'c06-152', distinct: 18, maxWaiting: 1, target: 0.84 },
      { id: 'c54', size: 70, seed: 'c54-83', distinct: 18, maxWaiting: 1, target: 0.84 },
      { id: 'c55', size: 72, seed: 'c55-1', distinct: 18, maxWaiting: 1, target: 0.83 },
      { id: 'c56', size: 72, seed: 'c56-6', distinct: 18, maxWaiting: 1, target: 0.82 },
      { id: 'c57', size: 74, seed: 'c57-2', distinct: 19, maxWaiting: 1, target: 0.82 },
      { id: 'c58', size: 74, seed: 'c58-14', distinct: 19, maxWaiting: 1, target: 0.81 },
      { id: 'c07', layout: 'torri', seed: 'c07-9', distinct: 30, maxWaiting: 2, target: 0.80 },
    ], // fine beginner
  },
  {
    id: 'intermediate',
    unlockAfter: 10,
    target: [0.75, 0.46],
    size: [76, 108],
    levels: [
      { id: 'c08', layout: 'diamante', seed: 'c08-5', distinct: 30, maxWaiting: 2, target: 0.76 },
      { id: 'c59', size: 78, seed: 'c59-134', distinct: 42, maxWaiting: 2, target: 0.74 },
      { id: 'c09', layout: 'fortezza', seed: 'c09-49', distinct: 32, maxWaiting: 2, target: 0.72 },
      { id: 'c60', size: 80, seed: 'c60-2', distinct: 42, maxWaiting: 2, target: 0.71 },
      { id: 'c61', size: 82, seed: 'c61-93', distinct: 42, maxWaiting: 2, target: 0.70 },
      { id: 'c62', size: 82, seed: 'c62-101', distinct: 42, maxWaiting: 2, target: 0.69 },
      { id: 'c10', layout: 'fiore', seed: 'c10-105', distinct: 33, maxWaiting: 2, target: 0.68 },
      { id: 'c63', size: 86, seed: 'c63-70', distinct: 42, maxWaiting: 2, target: 0.67 },
      { id: 'c64', size: 86, seed: 'c64-70', distinct: 42, maxWaiting: 2, target: 0.65 },
      { id: 'c11', layout: 'serpente', seed: 'c11-148', distinct: 34, maxWaiting: 2, target: 0.64 },
      { id: 'c65', size: 90, seed: 'c65-152', distinct: 42, maxWaiting: 2, target: 0.63 },
      { id: 'c66', size: 90, seed: 'c66-2', distinct: 42, maxWaiting: 2, target: 0.62 },
      { id: 'c12', layout: 'tempio', seed: 'c12-25', distinct: 36, maxWaiting: 2, target: 0.60 },
      { id: 'c67', size: 94, seed: 'c67-83', distinct: 42, maxWaiting: 2, target: 0.59 },
      { id: 'c68', size: 94, seed: 'c68-19', distinct: 42, maxWaiting: 2, target: 0.58 },
      { id: 'c69', size: 96, seed: 'c69-32', distinct: 42, maxWaiting: 2, target: 0.57 },
      { id: 'c70', size: 98, seed: 'c70-2', distinct: 42, maxWaiting: 2, target: 0.56 },
      { id: 'c13', layout: 'tartaruga', seed: 'c13-41', distinct: 42, maxWaiting: 2, target: 0.55 },
      { id: 'c71', size: 100, seed: 'c71-15', distinct: 42, maxWaiting: 2, target: 0.53 },
      { id: 'c72', size: 102, seed: 'c72-0', distinct: 42, maxWaiting: 2, target: 0.52 },
      { id: 'c14', layout: 'labirinto', seed: 'c14-0', distinct: 42, maxWaiting: 3, target: 0.50 },
      { id: 'c21', size: 88, seed: 'c21-16', distinct: 42, maxWaiting: 3, target: 0.50 },
      { id: 'c22', size: 94, seed: 'c22-1', distinct: 42, maxWaiting: 3, target: 0.46 },
      { id: 'c31', size: 92, seed: 'c31-71', distinct: 42, maxWaiting: 3, target: 0.46 },
      { id: 'c15', layout: 'terrazze', seed: 'c15-7', distinct: 42, maxWaiting: 3, target: 0.45 },
    ], // fine intermediate
  },
  {
    id: 'hard',
    unlockAfter: 10,
    target: [0.43, 0.14],
    size: [96, 144],
    levels: [
      { id: 'c23', size: 98, seed: 'c23-21', distinct: 42, maxWaiting: 3, target: 0.43 },
      { id: 'c32', size: 98, seed: 'c32-0', distinct: 42, maxWaiting: 3, target: 0.42 },
      { id: 'c16', layout: 'piramide', seed: 'c16-145', distinct: 42, maxWaiting: 3, target: 0.40 },
      { id: 'c24', size: 104, seed: 'c24-8', distinct: 42, maxWaiting: 3, target: 0.39 },
      { id: 'c33', size: 102, seed: 'c33-28', distinct: 42, maxWaiting: 3, target: 0.39 },
      { id: 'c73', size: 106, seed: 'c73-6', distinct: 42, maxWaiting: 3, target: 0.37 },
      { id: 'c25', size: 110, seed: 'c25-17', distinct: 42, maxWaiting: 3, target: 0.36 },
      { id: 'c17', layout: 'clessidra', seed: 'c17-284', distinct: 42, maxWaiting: 3, target: 0.35 },
      { id: 'c34', size: 108, seed: 'c34-35', distinct: 42, maxWaiting: 3, target: 0.35 },
      { id: 'c26', size: 114, seed: 'c26-3', distinct: 42, maxWaiting: 3, target: 0.32 },
      { id: 'c35', size: 114, seed: 'c35-11', distinct: 42, maxWaiting: 3, target: 0.32 },
      { id: 'c18', layout: 'corona', seed: 'c18-15', distinct: 42, maxWaiting: 3, target: 0.30 },
      { id: 'c27', size: 120, seed: 'c27-25', distinct: 42, maxWaiting: 3, target: 0.29 },
      { id: 'c36', size: 118, seed: 'c36-6', distinct: 42, maxWaiting: 3, target: 0.28 },
      { id: 'c19', layout: 'stella', seed: 'c19-9', distinct: 42, maxWaiting: 3, target: 0.25 },
      { id: 'c28', size: 126, seed: 'c28-33', distinct: 42, maxWaiting: 3, target: 0.25 },
      { id: 'c37', size: 124, seed: 'c37-12', distinct: 42, maxWaiting: 3, target: 0.25 },
      { id: 'c29', size: 130, seed: 'c29-1', distinct: 42, maxWaiting: 3, target: 0.22 },
      { id: 'c38', size: 130, seed: 'c38-71', distinct: 42, maxWaiting: 3, target: 0.21 },
      { id: 'c20', layout: 'citta', seed: 'c20-81', distinct: 42, maxWaiting: 3, target: 0.20 },
      { id: 'c30', size: 136, seed: 'c30-36', distinct: 42, maxWaiting: 3, target: 0.18 },
      { id: 'c39', size: 134, seed: 'c39-20', distinct: 42, maxWaiting: 3, target: 0.18 },
      { id: 'c74', size: 140, seed: 'c74-4', distinct: 42, maxWaiting: 3, target: 0.16 },
      { id: 'c75', size: 142, seed: 'c75-10', distinct: 42, maxWaiting: 3, target: 0.15 },
      { id: 'c40', size: 140, seed: 'c40-7', distinct: 42, maxWaiting: 3, target: 0.14 },
    ], // fine hard
  },
];

export const levels = tiers.flatMap((tier) => tier.levels);
