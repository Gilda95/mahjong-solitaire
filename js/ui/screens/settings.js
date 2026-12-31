import { t } from '../../i18n/index.js';
import { checkAchievements, dropLockedChoices } from '../../services/achievements.js';
import { hapticsAvailable, vibrate } from '../../services/haptics.js';
import { installMethod } from '../../services/install.js';
import { loadPicture } from '../../services/pictures.js';
import { play } from '../../services/sound.js';
import {
  exportCode, importCode, profile, resetProgress, settings,
} from '../../services/storage.js';
import { applyBackground, applyUiTheme, loadCollection } from '../../services/themes.js';
import { VERSION } from '../../version.js';
import { avatarView } from '../avatarView.js';
import { openDialog } from '../dialog.js';
import { h, header, icon } from '../dom.js';
import { showInstall } from '../installDialog.js';
import { openScreen } from '../router.js';
import { toggle } from '../toggle.js';

const message = (title, text) => openDialog({
  title,
  body: [h('p', {}, text)],
  actions: [{ id: 'ok', label: t('ok') }],
  cancel: 'ok',
});

async function copyCode(code, area) {
  try {
    await navigator.clipboard.writeText(code);
    return true;
  } catch {
    area.select(); // il codice resta selezionato per la copia manuale
    return document.execCommand('copy');
  }
}

function showExport() {
  const code = exportCode();
  const area = h('textarea', { class: 'code', readonly: true, rows: 5, 'aria-label': t('export.title') });
  area.value = code;
  const copy = h('button', { class: 'btn btn-primary', type: 'button' }, t('export.copy'));
  copy.addEventListener('click', async () => {
    copy.textContent = t(await copyCode(code, area) ? 'export.copied' : 'export.manual');
  });
  openDialog({
    title: t('export.title'),
    body: [h('p', {}, t('export.text')), area, h('div', { class: 'dialog-actions' }, copy)],
    actions: [{ id: 'close', label: t('close'), plain: true }],
    cancel: 'close',
  });
}

async function showImport() {
  const area = h('textarea', {
    class: 'code', rows: 5, 'aria-label': t('import.title'), placeholder: 'MJ1.…',
    autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false',
  });
  const choice = await openDialog({
    title: t('import.title'),
    body: [h('p', {}, t('import.text')), area],
    actions: [
      { id: 'import', label: t('import.confirm') },
      { id: 'close', label: t('cancel') },
    ],
    cancel: 'close',
  });
  if (choice !== 'import') return;
  const ok = importCode(area.value);
  if (ok) {
    checkAchievements();
    dropLockedChoices();
    await loadPicture();
    openScreen('settings'); // mostra il profilo appena importato
  }
  message(t(ok ? 'import.doneTitle' : 'import.errorTitle'), t(ok ? 'import.done' : 'import.error'));
}

/** Riallinea l'aspetto alle scelte salvate. */
async function applyChoices(app) {
  const { uiTheme, tileCollection, background } = settings();
  app.collection = await loadCollection(tileCollection);
  app.theme = await applyUiTheme(uiTheme);
  await Promise.all([applyBackground(background), loadPicture()]);
}

async function showReset(app) {
  const choice = await openDialog({
    title: t('reset.title'),
    body: [h('p', {}, t('reset.text'))],
    actions: [
      { id: 'close', label: t('cancel') },
      { id: 'reset', label: t('reset.confirm') },
    ],
    cancel: 'close',
  });
  if (choice !== 'reset') return;
  resetProgress();
  dropLockedChoices();
  await applyChoices(app);
  openScreen('settings');
  message(t('reset.doneTitle'), t('reset.done'));
}

const action = (key, onclick, detail) => h('button', { class: 'row row-btn', type: 'button', onclick },
  h('span', {}, t(key)), detail ? h('small', {}, detail, icon('next')) : null);

const section = (key, ...rows) => [
  h('h2', { class: 'section-title' }, t(key)),
  h('section', { class: 'panel' }, rows),
];

export function settingsScreen(app) {
  return {
    el: h('main', { class: 'screen scroll settings' },
      header(t('menu.settings')),
      h('button', {
        class: 'panel profile-card', type: 'button', onclick: () => openScreen('profile', { from: 'settings' }),
      }, avatarView(), h('span', {},
        h('strong', {}, profile().name || t('menu.createProfile')),
        h('small', {}, t('profile.edit'))), icon('next')),
      section('settings.game', toggle('dimBlocked'), toggle('showIndex'), toggle('showTimer')),
      section('settings.app',
        action('settings.themes', () => openScreen('themes'), app.theme.name),
        toggle('sounds', () => play('match')),
        hapticsAvailable ? toggle('haptics', () => vibrate('match')) : null),
      section('settings.progress',
        action('settings.export', showExport),
        action('settings.import', showImport),
        action('settings.reset', () => showReset(app))),
      installMethod() ? h('button', {
        class: 'btn settings-install', type: 'button', onclick: showInstall,
      }, t('settings.install')) : null,
      h('p', { class: 'settings-version' }, t('settings.version', { n: VERSION }))),
  };
}
