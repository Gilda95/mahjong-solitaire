import { NAME_MAX, cleanName } from '../../core/profile.js';
import { t } from '../../i18n/index.js';
import { lockOf } from '../../services/achievements.js';
import { choosePicture, currentPicture, listPictures } from '../../services/pictures.js';
import { profile, setProfile } from '../../services/storage.js';
import { avatarView } from '../avatarView.js';
import { h, header, icon } from '../dom.js';
import { showLocked } from '../lockedDialog.js';
import { goHome, openScreen } from '../router.js';
import { tabs } from '../tabs.js';

/** `from`: schermata a cui tornare, se diversa dal menu. */
export function profileScreen({ from } = {}) {
  const back = from ? () => openScreen(from) : goHome;
  const name = h('input', {
    class: 'name-input', type: 'text', maxlength: NAME_MAX, placeholder: t('profile.placeholder'),
    'aria-label': t('profile.name'), autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done',
    oninput: () => setProfile({ name: cleanName(name.value) }),
    onchange: () => { name.value = profile().name; },
    onkeydown: (e) => { if (e.key === 'Enter') name.blur(); },
  });
  name.value = profile().name;
  const preview = h('div', { class: 'profile-picture' });
  const choices = h('div', {});
  const status = h('p', { class: 'note', role: 'status' });
  let groups;
  let kind = profile().picture?.startsWith('tile/') ? 'tiles' : 'avatars';

  /** L'immagine in uso resta disponibile anche se una versione nuova la chiude. */
  const pictureLock = ({ id }) => (id === profile().picture ? undefined : lockOf(id));

  /** Prima le immagini disponibili, poi quelle a premio, infine le future. */
  const rank = (picture) => {
    const lock = pictureLock(picture);
    if (!lock) return 0;
    return lock.upcoming ? 2 : 1;
  };

  const option = (picture, tile) => {
    const lock = pictureLock(picture);
    const button = h('button', {
      class: `picture-option${lock ? ' locked' : ''}${lock?.upcoming ? ' upcoming' : ''}`,
      type: 'button',
      'aria-label': lock ? `${picture.label}, ${t('themes.locked')}` : picture.label,
      'aria-pressed': String(picture.id === profile().picture),
      onclick: () => {
        if (lock) {
          showLocked(lock, picture.label);
          return;
        }
        choosePicture(picture, tile);
        choices.querySelector('[aria-pressed="true"].picture-option')?.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        preview.replaceChildren(avatarView());
      },
    }, avatarView({ ...picture, tile }), lock ? icon('lock') : null);
    return button;
  };

  function draw() {
    const kinds = ['avatars', 'tiles'].map((id) => ({ id, label: t(`profile.${id}`) }));
    choices.replaceChildren(
      tabs(kinds, kind, (id) => {
        kind = id;
        draw();
      }),
      ...groups[kind].filter((group) => !lockOf(group.id)).flatMap((group) => [
        group.name ? h('h2', { class: 'section-title' }, group.name) : null,
        h('div', { class: 'picture-grid' }, [...group.pictures].sort((a, b) => rank(a) - rank(b)).map((p) => option(p, group.tile))),
      ]).filter(Boolean),
    );
  }

  preview.append(avatarView(currentPicture()));
  return {
    el: h('main', { class: 'screen scroll profile' },
      header(t('menu.profile'), null, back),
      preview, name, choices, status,
      h('p', { class: 'note' }, t('profile.private'))),
    async onShow() {
      try {
        groups = await listPictures();
        draw();
      } catch {
        status.textContent = t('profile.error');
      }
    },
    onBack() {
      if (!from) return false;
      back();
      return true;
    },
  };
}
