// Criteri delle stelle: modificare qui le soglie, non altrove.

export const STAR_RULES = [
  { stars: 3, maxShuffles: 0, maxAids: 3 },
  { stars: 2, maxShuffles: 1, maxAids: 8 },
];

/** Annullamenti e suggerimenti contano allo stesso modo come aiuti. */
export function starsFor({ undos, hints, shuffles }) {
  const rule = STAR_RULES.find((r) => shuffles <= r.maxShuffles && undos + hints <= r.maxAids);
  return rule ? rule.stars : 1;
}

/** A tempo: quota del tempo concesso entro cui si ottengono le stelle. */
export const TIME_STAR_RULES = [
  { stars: 3, share: 0.6 },
  { stars: 2, share: 0.8 },
];

/** `time` comprende le penalità, quindi gli aiuti incidono anche sulle stelle. */
export function starsForTime(time, limitMs) {
  return TIME_STAR_RULES.find((r) => time <= limitMs * r.share)?.stars ?? 1;
}
