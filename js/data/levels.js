// Per aggiungere un livello: una forma in layouts.js e una voce in fondo a
// questo elenco, poi `npm run tune` per scegliere il seed e `npm test`.
//
// id          non va mai cambiato: identifica i progressi salvati
// seed        distribuzione dei simboli, fissa per ogni livello
// distinct    quanti simboli diversi: più sono, meno copie ha ciascuno
// maxWaiting  tessere in attesa nella soluzione costruita (da 1 a 3)
// target      difficoltà voluta, come quota di vittorie di un giocatore
//             ingenuo (vedi core/difficulty.js): 1 facile, 0 difficile

export const levels = [
  { id: 'c01', name: 'Pagoda', layout: 'pagoda', seed: 'c01-1', distinct: 12, maxWaiting: 1, target: 0.99 },
  { id: 'c02', name: 'Isole', layout: 'isole', seed: 'c02-0', distinct: 15, maxWaiting: 1, target: 0.99 },
  { id: 'c03', name: 'Croce', layout: 'croce', seed: 'c03-6', distinct: 15, maxWaiting: 1, target: 0.95 },
  { id: 'c04', name: 'Ponte', layout: 'ponte', seed: 'c04-10', distinct: 13, maxWaiting: 1, target: 0.91 },
  { id: 'c05', name: 'Farfalla', layout: 'farfalla', seed: 'c05-4', distinct: 17, maxWaiting: 1, target: 0.87 },
  { id: 'c06', name: 'Anello', layout: 'anello', seed: 'c06-152', distinct: 18, maxWaiting: 1, target: 0.84 },
  { id: 'c07', name: 'Torri', layout: 'torri', seed: 'c07-9', distinct: 30, maxWaiting: 2, target: 0.80 },
  { id: 'c08', name: 'Diamante', layout: 'diamante', seed: 'c08-5', distinct: 30, maxWaiting: 2, target: 0.76 },
  { id: 'c09', name: 'Fortezza', layout: 'fortezza', seed: 'c09-49', distinct: 32, maxWaiting: 2, target: 0.72 },
  { id: 'c10', name: 'Fiore', layout: 'fiore', seed: 'c10-105', distinct: 33, maxWaiting: 2, target: 0.68 },
  { id: 'c11', name: 'Serpente', layout: 'serpente', seed: 'c11-148', distinct: 34, maxWaiting: 2, target: 0.64 },
  { id: 'c12', name: 'Tempio', layout: 'tempio', seed: 'c12-25', distinct: 36, maxWaiting: 2, target: 0.60 },
  { id: 'c13', name: 'Tartaruga', layout: 'tartaruga', seed: 'c13-41', distinct: 42, maxWaiting: 2, target: 0.55 },
  { id: 'c14', name: 'Labirinto', layout: 'labirinto', seed: 'c14-0', distinct: 42, maxWaiting: 3, target: 0.50 },
  { id: 'c15', name: 'Terrazze', layout: 'terrazze', seed: 'c15-7', distinct: 42, maxWaiting: 3, target: 0.45 },
  { id: 'c16', name: 'Piramide', layout: 'piramide', seed: 'c16-145', distinct: 42, maxWaiting: 3, target: 0.40 },
  { id: 'c17', name: 'Clessidra', layout: 'clessidra', seed: 'c17-284', distinct: 42, maxWaiting: 3, target: 0.35 },
  { id: 'c18', name: 'Corona', layout: 'corona', seed: 'c18-15', distinct: 42, maxWaiting: 3, target: 0.30 },
  { id: 'c19', name: 'Stella', layout: 'stella', seed: 'c19-9', distinct: 42, maxWaiting: 3, target: 0.25 },
  { id: 'c20', name: 'Città Proibita', layout: 'citta', seed: 'c20-81', distinct: 42, maxWaiting: 3, target: 0.20 },
];
