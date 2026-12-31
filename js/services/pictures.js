// Immagini del profilo: avatar di themes/avatars e tessere delle collezioni.

import { profile, setProfile } from './storage.js';
import { getJson, listThemes, loadImage, url } from './themes.js';

let current = null; // { src, label, tile } dell'immagine scelta, già caricata

export const currentPicture = () => current;

/** Gruppi tra cui scegliere: [{ id, name, tile, pictures: [{ id, src, label }] }]. */
export async function listPictures() {
  const [avatars, { tiles }] = await Promise.all([getJson('avatars/avatars.json'), listThemes()]);
  return {
    avatars: [{
      tile: false,
      pictures: avatars.map((a) => ({ id: `avatar/${a.id}`, src: url(`avatars/${a.image}`), label: a.label })),
    }],
    tiles: tiles.map(({ id, name, symbols }) => ({
      id: `tiles/${id}`,
      name,
      tile: true,
      pictures: symbols.map((s) => ({ id: `tile/${id}/${s.id}`, src: s.src, label: s.label })),
    })),
  };
}

async function find(id) {
  const { avatars, tiles } = await listPictures();
  for (const { tile, pictures } of [...avatars, ...tiles]) {
    const picture = pictures.find((p) => p.id === id);
    if (picture) return { ...picture, tile };
  }
  return null; // immagine non più disponibile
}

/** Prepara l'immagine salvata. Se manca si usa quella generica: il gioco parte comunque. */
export async function loadPicture() {
  const { picture } = profile();
  current = null;
  if (!picture) return;
  try {
    const found = await find(picture);
    if (found) current = { ...found, src: await loadImage(found.src) };
  } catch (error) {
    console.warn('Immagine del profilo non disponibile', error);
  }
}

export function choosePicture(picture, tile) {
  current = { ...picture, tile };
  setProfile({ picture: picture.id });
}
