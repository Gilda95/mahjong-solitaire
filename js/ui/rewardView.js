import { listPictures } from '../services/pictures.js';
import { listThemes } from '../services/themes.js';
import { avatarView } from './avatarView.js';
import { h } from './dom.js';
import { createTile } from './tileView.js';

export const tilesRow = (faces) => h('span', { class: 'showcase', 'aria-hidden': 'true' },
  faces.map((face) => createTile(face, 'span')));

/** Miniatura del menu con i colori del tema, letti dalle sue stesse variabili. */
export function uiPreview(theme, faces) {
  const preview = h('span', { class: 'theme-preview', 'aria-hidden': 'true' },
    tilesRow(faces.slice(0, 3)),
    h('span', { class: 'mini-panel' }, h('span', { class: 'mini-play' }), h('span', { class: 'mini-button' })));
  for (const [name, value] of Object.entries(theme.vars)) preview.style.setProperty(`--${name}`, value);
  return preview;
}

export function backgroundPreview({ pattern }) {
  const preview = h('span', { class: 'background-preview', 'aria-hidden': 'true' });
  preview.style.backgroundImage = pattern;
  return preview;
}

/** Anteprima di un premio (`avatar/<id>`, `ui/<id>`…); null se non si carica. */
export async function rewardView(reward, faces) {
  const [kind, id] = reward.split('/');
  try {
    if (kind === 'avatar') {
      const { avatars } = await listPictures();
      return avatarView(avatars[0].pictures.find((p) => p.id === reward));
    }
    const found = (await listThemes())[kind].find((x) => x.id === id);
    if (kind === 'ui') return uiPreview(found, faces);
    return kind === 'tiles' ? tilesRow(found.preview) : backgroundPreview(found);
  } catch {
    return null;
  }
}
