// Per aggiungere un livello: una disposizione in `layouts` (X = tessera,
// al massimo 8x8) e una voce in `levels`. `npm test` ne verifica la validità.
//
// seed        distribuzione dei simboli, fissa per ogni livello
// maxWaiting  tessere in attesa richieste dalla soluzione costruita
//             (1 = facile, 3 = massimo)

export const layouts = {
  pagoda: {
    layers: [
      { rows: ['.XXXX.', 'XXXXXX', 'XXXXXX', 'XXXXXX', 'XXXXXX', '.XXXX.'] },
      { rows: ['......', '.XXXX.', '.XXXX.', '.XXXX.'], dy: 1 },
      { rows: ['......', '......', '..XX..', '..XX..'] },
    ],
  },
};

export const levels = [
  { id: 'c01', name: 'Pagoda', layout: 'pagoda', seed: 'c01-1', maxWaiting: 1 },
];
