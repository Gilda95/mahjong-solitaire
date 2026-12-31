// Regole del profilo, indipendenti da schermate e salvataggio.

export const NAME_MAX = 20;

/** Toglie caratteri invisibili e spazi superflui, poi limita la lunghezza. */
export function cleanName(text) {
  const plain = String(text ?? '')
    .replace(/\s+/g, ' ')
    .replace(/[\p{Cc}\p{Co}\p{Cs}\u200B\u200E\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/gu, '')
    .trim();
  return [...plain].slice(0, NAME_MAX).join('').trim();
}

/**
 * Id dell'immagine: `avatar/<id>` oppure `tile/<collezione>/<simbolo>`. È lo
 * stesso su ogni telefono, qualunque sia il tema in uso.
 */
export const isPictureId = (id) => typeof id === 'string'
  && /^(avatar\/[\w-]{1,40}|tile\/[\w-]{1,40}\/[\w-]{1,40})$/.test(id);

export const cleanProfile = (raw) => ({
  name: cleanName(raw?.name),
  picture: isPictureId(raw?.picture) ? raw.picture : null,
});
