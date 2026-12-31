// Regole della sfida giornaliera. Una volta pubblicata, un'epoca non si
// modifica: cambierebbero le sfide già giocate. Per aggiornarle si aggiunge
// una nuova epoca con `from` nel futuro (e forme nuove, mai modificate).

export const dailyEras = [
  {
    from: '2020-01-01',
    // Difficoltà da lunedì a domenica, nella stessa scala dei livelli.
    targets: [0.95, 0.88, 0.8, 0.7, 0.6, 0.48, 0.35],
    layouts: [
      'pagoda', 'croce', 'ponte', 'farfalla', 'anello', 'torri', 'diamante',
      'fortezza', 'fiore', 'serpente', 'tempio', 'tartaruga', 'labirinto',
      'terrazze', 'piramide', 'clessidra', 'corona', 'stella', 'citta',
    ],
  },
];
