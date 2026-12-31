// Obiettivi e premi. Per aggiungerne uno: una voce qui e i testi
// `goal.<id>` e `goal.<id>.reward` in i18n/it.js.
//
//   group     sezione della schermata Obiettivi
//   goal      valore da raggiungere
//   progress  valore attuale, ricavato dai fatti (vedi services/achievements.js)
//   reward    contenuto che resta chiuso fino ad allora: avatar/<id>, ui/<id>,
//             tiles/<id> o backgrounds/<id>, come nelle cartelle di /themes
//
// Gli id non vanno cambiati: identificano gli obiettivi già raggiunti.

import { tiers } from './levels.js';

const [beginner] = tiers;
const totalLevels = tiers.reduce((sum, tier) => sum + tier.levels.length, 0);

/** Sezioni della schermata Obiettivi, nell'ordine in cui compaiono. */
export const groups = ['levels', 'timed', 'daily', 'games'];

export const achievements = [
  // Livelli completati in classica o a tempo
  { id: 'first', group: 'levels', goal: 1, progress: (f) => f.completed, reward: 'avatar/raccoon' },
  { id: 'levels5', group: 'levels', goal: 5, progress: (f) => f.completed, reward: 'tiles/dogs' },
  { id: 'beginner10', group: 'levels', goal: 10, progress: (f) => f.byTier.beginner, reward: 'ui/notte' },
  { id: 'intermediate10', group: 'levels', goal: 10, progress: (f) => f.byTier.intermediate, reward: 'tiles/cards' },
  { id: 'hard10', group: 'levels', goal: 10, progress: (f) => f.byTier.hard, reward: 'avatar/dragon' },
  { id: 'hardStars', group: 'levels', goal: 1, progress: (f) => f.hardThreeStars, reward: 'avatar/lion' },
  { id: 'stars50', group: 'levels', goal: 50, progress: (f) => f.stars, reward: 'ui/melograno' },
  { id: 'stars100', group: 'levels', goal: 100, progress: (f) => f.stars, reward: 'tiles/japan' },
  { id: 'stars150', group: 'levels', goal: 150, progress: (f) => f.stars, reward: 'avatar/bear' },
  { id: 'beginnerStars', group: 'levels', goal: beginner.levels.length, progress: (f) => f.beginnerThreeStars, reward: 'backgrounds/lattice' },
  { id: 'allLevels', group: 'levels', goal: totalLevels, progress: (f) => f.bestMode, reward: 'ui/ebano' },

  // Solo a tempo
  { id: 'timed1', group: 'timed', goal: 1, progress: (f) => f.timed, reward: 'avatar/rabbit' },
  { id: 'timed5', group: 'timed', goal: 5, progress: (f) => f.timed, reward: 'tiles/cats' },
  { id: 'halfTime', group: 'timed', goal: 1, progress: (f) => f.halfTime, reward: 'avatar/cheetah' },
  { id: 'timed10', group: 'timed', goal: 10, progress: (f) => f.timed, reward: 'avatar/fox' },
  { id: 'timedStars10', group: 'timed', goal: 10, progress: (f) => f.timedThreeStars, reward: 'avatar/tiger' },
  { id: 'timedBeginner', group: 'timed', goal: beginner.levels.length, progress: (f) => f.timedBeginner, reward: 'avatar/penguin' },

  // Sfida giornaliera
  { id: 'daily1', group: 'daily', goal: 1, progress: (f) => f.daily, reward: 'avatar/robin' },
  { id: 'daily5', group: 'daily', goal: 5, progress: (f) => f.daily, reward: 'tiles/china' },
  { id: 'streak7', group: 'daily', goal: 7, progress: (f) => f.longestStreak, reward: 'backgrounds/waves' },
  { id: 'streak30', group: 'daily', goal: 30, progress: (f) => f.longestStreak, reward: 'avatar/unicorn' },

  // Tutte le partite
  { id: 'allModes', group: 'games', goal: 3, progress: (f) => f.modesWon, reward: 'avatar/monkey' },
  { id: 'noAids', group: 'games', goal: 1, progress: (f) => f.noAids, reward: 'avatar/hedgehog' },
  { id: 'noAids10', group: 'games', goal: 10, progress: (f) => f.noAids, reward: 'avatar/owl' },
  { id: 'wins50', group: 'games', goal: 50, progress: (f) => f.wins, reward: 'avatar/capybara' },
];

/** Contenuti chiusi in attesa di un obiettivo in una versione futura. */
export const upcoming = ['avatar/panda', 'avatar/koala', 'avatar/frog'];
