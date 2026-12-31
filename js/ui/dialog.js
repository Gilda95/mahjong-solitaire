import { h } from './dom.js';

let current = null;

/**
 * Mostra una finestra e restituisce l'id dell'azione scelta. `cancel` è
 * l'azione equivalente a Esc o al gesto Indietro.
 */
export function openDialog({ title, body = [], actions, cancel }) {
  closeDialog();
  return new Promise((resolve) => {
    const dialog = h('dialog', { class: 'dialog', tabindex: '-1', 'aria-label': title },
      h('h2', {}, title),
      ...body,
      h('div', { class: 'dialog-actions' }, actions.map((a, i) => h('button', {
        class: i === 0 && !a.plain ? 'btn btn-primary' : 'btn',
        type: 'button',
        onclick: () => dialog.close(a.id),
      }, a.label))));
    dialog.addEventListener('close', () => {
      dialog.remove();
      if (current === dialog) current = null;
      resolve(dialog.returnValue || cancel);
    });
    document.body.append(dialog);
    current = dialog;
    dialog.showModal();
    // Il browser evidenzierebbe il primo comando come se fosse selezionato.
    dialog.focus();
  });
}

/** Chiude la finestra aperta come se fosse stata annullata. */
export function closeDialog() {
  if (!current) return false;
  current.close();
  return true;
}
