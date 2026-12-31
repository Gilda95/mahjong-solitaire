// Sfida giornaliera: dipende solo dalla data, quindi è uguale per tutti.

import { dailyEras } from '../data/daily.js';
import { addDays, weekday } from './dates.js';
import { createRng } from './rng.js';
import { newDealSeed } from './session.js';

export const DAILY_HISTORY = 30; // giorni passati ancora giocabili

const eraOf = (date) => [...dailyEras].reverse().find((era) => era.from <= date);
const draw = (date, list) => createRng(`daily/${date}`).pick(list);

/** Forma del giorno, diversa da quella estratta per il giorno prima. */
function layoutOf(date) {
  const { layouts } = eraOf(date);
  const previous = draw(addDays(date, -1), layouts);
  const layout = draw(date, layouts);
  return layout === previous
    ? layouts[(layouts.indexOf(layout) + 1) % layouts.length]
    : layout;
}

export function dailyLevel(date) {
  const target = eraOf(date).targets[weekday(date)];
  const level = {
    id: `daily-${date}`,
    layout: layoutOf(date),
    distinct: 42,
    maxWaiting: target > 0.75 ? 1 : target > 0.5 ? 2 : 3,
    target,
  };
  return { ...level, seed: newDealSeed(level, 'daily') };
}

/** Serie di giorni completati nel giorno stesso: attuale e più lunga. */
export function streaks(records, today) {
  const days = Object.keys(records).filter((d) => records[d].onTime).sort();
  let longest = 0;
  let run = 0;
  let previous = null;
  for (const day of days) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  // La serie resta viva finché c'è tempo per la sfida di oggi.
  const alive = previous === today || previous === addDays(today, -1);
  return { current: alive ? run : 0, longest };
}
