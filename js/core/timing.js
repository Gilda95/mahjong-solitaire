// Regole della modalità a tempo: modificare qui durate e penalità.

/** Secondi aggiunti al tempo per ogni aiuto usato. */
export const PENALTY = { undos: 5, hints: 10, shuffles: 20 };

export const penaltyMs = (counters) => 1000 * Object.entries(PENALTY)
  .reduce((sum, [key, seconds]) => sum + seconds * counters[key], 0);

/**
 * Tempo concesso: da 2,5 secondi per tessera nei livelli facili a 4 in quelli
 * difficili, arrotondato a 5 secondi.
 */
export function timeLimitMs(tileCount, target) {
  const seconds = tileCount * (2.5 + 1.5 * (1 - target));
  return Math.round(seconds / 5) * 5000;
}
