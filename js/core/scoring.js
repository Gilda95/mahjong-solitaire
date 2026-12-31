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
