// Navigazione tra schermate. Ogni schermata è una funzione(params) che
// restituisce { el, onShow?, onBack?, destroy?, refreshOnReturn? }.
// onBack() === true: la schermata ha gestito il gesto Indietro e resta aperta.
// refreshOnReturn: va ridisegnata tornando all'app, perché dipende dalla data.

const HOME = 'menu';
const screens = {};
let root;
let current;
let shown;
let atHome = true;
let leaving = false;

export function registerScreens(map) {
  Object.assign(screens, map);
}

function render(name, params) {
  current?.destroy?.();
  shown = [name, params];
  atHome = name === HOME;
  current = screens[name](params);
  root.replaceChildren(current.el);
  current.onShow?.();
}

export function startRouter(element) {
  root = element;
  history.replaceState({ screen: HOME }, '');
  window.addEventListener('popstate', () => {
    if (!leaving && current.onBack?.()) {
      history.pushState({ screen: 'open' }, '');
      return;
    }
    leaving = false;
    render(HOME);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && current.refreshOnReturn) render(...shown);
  });
  render(HOME);
}

export function openScreen(name, params) {
  // Una sola voce di cronologia oltre al menu: Indietro torna sempre lì.
  if (atHome) history.pushState({ screen: 'open' }, '');
  render(name, params);
}

export function goHome() {
  leaving = true;
  history.back();
}
