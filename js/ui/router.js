// Navigazione tra schermate. Ogni schermata è una funzione(params) che
// restituisce { el, onShow?, onBack?, destroy? }. onBack() === true significa
// che la schermata ha gestito il gesto Indietro e resta aperta.

const HOME = 'menu';
const screens = {};
let root;
let current;
let leaving = false;

export function registerScreens(map) {
  Object.assign(screens, map);
}

function render(name, params) {
  current?.destroy?.();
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
  render(HOME);
}

export function openScreen(name, params) {
  history.pushState({ screen: 'open' }, '');
  render(name, params);
}

export function goHome() {
  leaving = true;
  history.back();
}
