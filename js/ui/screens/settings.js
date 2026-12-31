import { t } from '../../i18n/index.js';
import { exportCode, importCode, setSetting, settings } from '../../services/storage.js';
import { openDialog } from '../dialog.js';
import { h, icon } from '../dom.js';
import { goHome } from '../router.js';

function toggle(name) {
  const input = h('input', {
    type: 'checkbox',
    role: 'switch',
    checked: settings()[name],
    onchange: () => setSetting(name, input.checked),
  });
  return h('label', { class: 'row' }, h('span', {}, t(`settings.${name}`)), input);
}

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
  message(t(ok ? 'import.doneTitle' : 'import.errorTitle'), t(ok ? 'import.done' : 'import.error'));
}

const action = (key, onclick) => h('button', { class: 'row row-btn', type: 'button', onclick }, t(key));

export function settingsScreen() {
  return {
    el: h('main', { class: 'screen scroll settings' },
      h('header', { class: 'topbar' },
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('back'), onclick: goHome }, icon('back')),
        h('h1', {}, t('menu.settings'))),
      h('section', { class: 'panel' },
        toggle('dimBlocked'),
        toggle('showIndex'),
        toggle('showTimer'),
        h('div', { class: 'row muted' }, h('span', {}, t('settings.themes')), h('small', {}, t('soon')))),
      h('h2', { class: 'section-title' }, t('settings.progress')),
      h('section', { class: 'panel' },
        action('settings.export', showExport),
        action('settings.import', showImport))),
  };
}
