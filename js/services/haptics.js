// Vibrazione al tocco. Android la offre ai siti; Safari su iPhone no, ma da
// iOS 18 il suo interruttore nativo vibra quando cambia: se ne attiva uno
// nascosto. Non è un comportamento garantito da Apple, quindi può mancare.

import { isIos } from './install.js';
import { settings } from './storage.js';

const touch = navigator.maxTouchPoints > 0;
const canVibrate = touch && 'vibrate' in navigator;

export const hapticsAvailable = canVibrate || isIos();

// Millisecondi: vibrazione, pausa, vibrazione…
const patterns = {
  pick: [12],
  match: [14, 90, 24],
  blocked: [8, 40, 8],
  shuffle: [10, 40, 10, 40, 10],
  win: [20, 70, 20, 70, 45],
  lose: [60],
};

function tapSwitch() {
  const label = document.createElement('label');
  label.style.display = 'none';
  label.innerHTML = '<input type="checkbox" switch>';
  document.head.append(label);
  label.click();
  label.remove();
}

export function vibrate(name) {
  if (!hapticsAvailable || !settings().haptics) return;
  if (canVibrate) navigator.vibrate(patterns[name]);
  else tapSwitch();
}
