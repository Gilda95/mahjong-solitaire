// Avanzamento degli obiettivi e contenuti ancora chiusi. Quasi tutto si ricava
// dai risultati salvati, quindi contano anche quelli ottenuti in passato.

import { streaks } from '../core/daily.js';
import { dateKey } from '../core/dates.js';
import { achievements } from '../data/achievements.js';
import { levels, tiers } from '../data/levels.js';
import { limitOf, recordOf, starsOf } from './matches.js';
import {
  addAchievements, dailyRecords, earnedAchievements, feats, profile, setProfile, setSetting, settings,
} from './storage.js';

const HALF = 0.5; // quota del tempo concesso per l'obiettivo di velocità
const MODES = ['classic', 'timed'];

function facts() {
  const done = (mode, list = levels) => list.filter((l) => recordOf(mode, l));
  const inAnyMode = (list) => list.filter((l) => MODES.some((mode) => recordOf(mode, l))).length;
  const mostIn = (count) => Math.max(...MODES.map(count));
  return {
    completed: inAnyMode(levels),
    byTier: Object.fromEntries(tiers.map((tier) => [tier.id, inAnyMode(tier.levels)])),
    bestMode: mostIn((mode) => done(mode).length),
    beginnerThreeStars: mostIn((mode) => tiers[0].levels.filter((l) => starsOf(mode, l) === 3).length),
    stars: MODES.reduce((sum, mode) => sum + done(mode).reduce((n, l) => n + starsOf(mode, l), 0), 0),
    halfTime: done('timed').filter((l) => recordOf('timed', l).bestTime <= limitOf(l) * HALF).length,
    longestStreak: streaks(dailyRecords(), dateKey()).longest,
    noAids: feats().noAids,
  };
}

/** Elenco con lo stato attuale: { ...obiettivo, value, earned }. */
export function listAchievements() {
  const now = facts();
  const earned = earnedAchievements();
  return achievements.map((a) => ({
    ...a, value: Math.min(a.goal, a.progress(now)), earned: earned.includes(a.id),
  }));
}

/** Registra gli obiettivi appena raggiunti e li restituisce. Non si perdono più. */
export function checkAchievements() {
  const reached = listAchievements().filter((a) => !a.earned && a.value >= a.goal);
  if (reached.length) addAchievements(reached.map((a) => a.id));
  return reached;
}

/** Obiettivo che tiene chiuso un contenuto, oppure undefined se è disponibile. */
export const lockOf = (content) => (
  achievements.find((a) => a.reward === content && !earnedAchievements().includes(a.id)));

/** Rinuncia alle scelte non più disponibili, per esempio dopo un azzeramento. */
export function dropLockedChoices() {
  const { uiTheme, tileCollection, background } = settings();
  if (lockOf(`ui/${uiTheme}`)) setSetting('uiTheme', null);
  if (lockOf(`tiles/${tileCollection}`)) setSetting('tileCollection', null);
  if (lockOf(`backgrounds/${background}`)) setSetting('background', null);
  const { picture } = profile();
  const [kind, collection] = picture?.split('/') ?? [];
  if (lockOf(kind === 'tile' ? `tiles/${collection}` : picture)) setProfile({ picture: null });
}
