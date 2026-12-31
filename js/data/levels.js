// Livelli classici e a tempo. Per aggiungerne altri, ad esempio 20:
//
//   npm run tune -- --add 20 --write
//
// Il comando crea tabelloni nuovi, ne misura la difficoltà e li scrive qui.
//
// id          non va mai cambiato: identifica i progressi salvati
// layout      forma disegnata a mano (layouts.js), oppure
// size        numero di tessere di un tabellone generato a partire dall'id
// seed        distribuzione dei simboli, fissa per ogni livello
// distinct    quanti simboli diversi: più sono, meno copie ha ciascuno
// maxWaiting  tessere in attesa nella soluzione costruita (da 1 a 3)
// target      difficoltà voluta, come quota di vittorie di un giocatore
//             ingenuo (vedi core/difficulty.js): 1 facile, 0 difficile

export const levels = [
  { id: 'c01', layout: 'pagoda', seed: 'c01-1', distinct: 12, maxWaiting: 1, target: 0.99 },
  { id: 'c02', layout: 'isole', seed: 'c02-0', distinct: 15, maxWaiting: 1, target: 0.99 },
  { id: 'c03', layout: 'croce', seed: 'c03-6', distinct: 15, maxWaiting: 1, target: 0.95 },
  { id: 'c04', layout: 'ponte', seed: 'c04-10', distinct: 13, maxWaiting: 1, target: 0.91 },
  { id: 'c05', layout: 'farfalla', seed: 'c05-4', distinct: 17, maxWaiting: 1, target: 0.87 },
  { id: 'c06', layout: 'anello', seed: 'c06-152', distinct: 18, maxWaiting: 1, target: 0.84 },
  { id: 'c07', layout: 'torri', seed: 'c07-9', distinct: 30, maxWaiting: 2, target: 0.80 },
  { id: 'c08', layout: 'diamante', seed: 'c08-5', distinct: 30, maxWaiting: 2, target: 0.76 },
  { id: 'c09', layout: 'fortezza', seed: 'c09-49', distinct: 32, maxWaiting: 2, target: 0.72 },
  { id: 'c10', layout: 'fiore', seed: 'c10-105', distinct: 33, maxWaiting: 2, target: 0.68 },
  { id: 'c11', layout: 'serpente', seed: 'c11-148', distinct: 34, maxWaiting: 2, target: 0.64 },
  { id: 'c12', layout: 'tempio', seed: 'c12-25', distinct: 36, maxWaiting: 2, target: 0.60 },
  { id: 'c13', layout: 'tartaruga', seed: 'c13-41', distinct: 42, maxWaiting: 2, target: 0.55 },
  { id: 'c14', layout: 'labirinto', seed: 'c14-0', distinct: 42, maxWaiting: 3, target: 0.50 },
  { id: 'c15', layout: 'terrazze', seed: 'c15-7', distinct: 42, maxWaiting: 3, target: 0.45 },
  { id: 'c16', layout: 'piramide', seed: 'c16-145', distinct: 42, maxWaiting: 3, target: 0.40 },
  { id: 'c17', layout: 'clessidra', seed: 'c17-284', distinct: 42, maxWaiting: 3, target: 0.35 },
  { id: 'c18', layout: 'corona', seed: 'c18-15', distinct: 42, maxWaiting: 3, target: 0.30 },
  { id: 'c19', layout: 'stella', seed: 'c19-9', distinct: 42, maxWaiting: 3, target: 0.25 },
  { id: 'c20', layout: 'citta', seed: 'c20-81', distinct: 42, maxWaiting: 3, target: 0.20 },
  { id: 'c21', size: 88, seed: 'c21-16', distinct: 42, maxWaiting: 3, target: 0.50 },
  { id: 'c22', size: 94, seed: 'c22-1', distinct: 42, maxWaiting: 3, target: 0.46 },
  { id: 'c23', size: 98, seed: 'c23-21', distinct: 42, maxWaiting: 3, target: 0.43 },
  { id: 'c24', size: 104, seed: 'c24-8', distinct: 42, maxWaiting: 3, target: 0.39 },
  { id: 'c25', size: 110, seed: 'c25-17', distinct: 42, maxWaiting: 3, target: 0.36 },
  { id: 'c26', size: 114, seed: 'c26-3', distinct: 42, maxWaiting: 3, target: 0.32 },
  { id: 'c27', size: 120, seed: 'c27-25', distinct: 42, maxWaiting: 3, target: 0.29 },
  { id: 'c28', size: 126, seed: 'c28-33', distinct: 42, maxWaiting: 3, target: 0.25 },
  { id: 'c29', size: 130, seed: 'c29-1', distinct: 42, maxWaiting: 3, target: 0.22 },
  { id: 'c30', size: 136, seed: 'c30-36', distinct: 42, maxWaiting: 3, target: 0.18 },
  { id: 'c31', size: 92, seed: 'c31-71', distinct: 42, maxWaiting: 3, target: 0.46 },
  { id: 'c32', size: 98, seed: 'c32-0', distinct: 42, maxWaiting: 3, target: 0.42 },
  { id: 'c33', size: 102, seed: 'c33-28', distinct: 42, maxWaiting: 3, target: 0.39 },
  { id: 'c34', size: 108, seed: 'c34-35', distinct: 42, maxWaiting: 3, target: 0.35 },
  { id: 'c35', size: 114, seed: 'c35-11', distinct: 42, maxWaiting: 3, target: 0.32 },
  { id: 'c36', size: 118, seed: 'c36-6', distinct: 42, maxWaiting: 3, target: 0.28 },
  { id: 'c37', size: 124, seed: 'c37-12', distinct: 42, maxWaiting: 3, target: 0.25 },
  { id: 'c38', size: 130, seed: 'c38-71', distinct: 42, maxWaiting: 3, target: 0.21 },
  { id: 'c39', size: 134, seed: 'c39-20', distinct: 42, maxWaiting: 3, target: 0.18 },
  { id: 'c40', size: 140, seed: 'c40-7', distinct: 42, maxWaiting: 3, target: 0.14 },
];
