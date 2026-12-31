// Obiettivi e premi. Per aggiungerne uno: una voce qui e i testi
// `goal.<id>` e `goal.<id>.reward` in i18n/it.js.
//
//   goal      valore da raggiungere
//   progress  valore attuale, ricavato dai fatti (vedi services/achievements.js)
//   reward    contenuto che resta chiuso fino ad allora: avatar/<id>, ui/<id>,
//             tiles/<id> o backgrounds/<id>, come nelle cartelle di /themes
//
// Gli id non vanno cambiati: identificano gli obiettivi già raggiunti.

import { tiers } from './levels.js';

const [beginner] = tiers;
const totalLevels = tiers.reduce((sum, tier) => sum + tier.levels.length, 0);

export const achievements = [
  { id: 'first', goal: 1, progress: (f) => f.completed, reward: 'avatar/raccoon' },
  { id: 'noAids', goal: 1, progress: (f) => f.noAids, reward: 'avatar/hedgehog' },
  { id: 'halfTime', goal: 1, progress: (f) => f.halfTime, reward: 'avatar/cheetah' },
  { id: 'beginner10', goal: 10, progress: (f) => f.byTier.beginner, reward: 'ui/notte' },
  { id: 'stars50', goal: 50, progress: (f) => f.stars, reward: 'ui/melograno' },
  { id: 'streak7', goal: 7, progress: (f) => f.longestStreak, reward: 'backgrounds/waves' },
  { id: 'intermediate10', goal: 10, progress: (f) => f.byTier.intermediate, reward: 'tiles/cards' },
  { id: 'beginnerStars', goal: beginner.levels.length, progress: (f) => f.beginnerThreeStars, reward: 'backgrounds/lattice' },
  { id: 'hard10', goal: 10, progress: (f) => f.byTier.hard, reward: 'avatar/dragon' },
  { id: 'allLevels', goal: totalLevels, progress: (f) => f.bestMode, reward: 'ui/ebano' },
];
