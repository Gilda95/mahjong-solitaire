// Vibrazione al tocco. Android la offre ai siti; Safari su iPhone no, ma il suo
// interruttore nativo vibra quando cambia. Da iOS 26.5 conta solo un tocco vero,
// non un clic simulato dal codice: sugli elementi che devono vibrare si stende
// quindi un'etichetta trasparente (hapticLayer) che passa il tocco a un
// interruttore nascosto. Su iPhone la vibrazione è una sola, uguale per tutto, e
// non può partire senza un tocco. Apple non garantisce questo comportamento.

import { isIos } from './install.js';
import { settings } from './storage.js';

const touch = navigator.maxTouchPoints > 0;
const canVibrate = touch && 'vibrate' in navigator;

const nativeSwitch = isIos() && 'switch' in HTMLInputElement.prototype;

export const hapticsAvailable = canVibrate || nativeSwitch;

// Millisecondi: vibrazione, pausa, vibrazione…
const patterns = {
  pick: [12],
  match: [14, 90, 24],
  blocked: [8, 40, 8],
  shuffle: [10, 40, 10, 40, 10],
  win: [20, 70, 20, 70, 45],
  lose: [60],
};

/** Strato da mettere dentro un elemento posizionato; null dove non serve. */
export function hapticLayer() {
  if (canVibrate || !nativeSwitch) return null;
  const label = document.createElement('label');
  label.className = 'haptic';
  label.setAttribute('aria-hidden', 'true');
  label.innerHTML = '<input type="checkbox" switch tabindex="-1">';
  // Il clic inoltrato all'interruttore non deve contare come un secondo tocco.
  label.firstChild.addEventListener('click', (e) => e.stopPropagation());
  return label;
}

/** Attiva o disattiva gli strati secondo le impostazioni. */
export function applyHaptics() {
  document.documentElement.classList.toggle('no-haptics', !settings().haptics);
}

export function vibrate(name) {
  if (canVibrate && settings().haptics) navigator.vibrate(patterns[name]);
}
