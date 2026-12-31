// Aggiunta alla schermata Home e uso senza connessione.

let promptEvent = null; // Android e computer: finestra di installazione del browser
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  promptEvent = e;
});
window.addEventListener('appinstalled', () => { promptEvent = null; });

const isInstalled = () => navigator.standalone === true
  || matchMedia('(display-mode: standalone)').matches;

function platform() {
  const { userAgent, maxTouchPoints } = navigator;
  // iPadOS si presenta come un Mac, ma con lo schermo touch.
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'ios';
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return 'ios';
  return /Android/.test(userAgent) ? 'android' : 'desktop';
}

/** Come si può installare: 'prompt', 'ios', 'android', oppure null. */
export function installMethod() {
  if (isInstalled()) return null;
  if (promptEvent) return 'prompt';
  const device = platform();
  return device === 'desktop' ? null : device;
}

export function promptInstall() {
  promptEvent?.prompt();
  promptEvent = null; // il browser permette di usarla una sola volta
}

// Aggiornamenti: la nuova versione si scarica mentre si gioca e resta in attesa,
// così una partita non mescola mai file di versioni diverse.

let waiting = null;

/** true se una nuova versione è pronta. */
export const updateReady = () => Boolean(waiting);

export function applyUpdate() {
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  waiting.postMessage('activate');
}

/** Durante lo sviluppo su localhost la copia offline è disattivata. */
const enabled = 'serviceWorker' in navigator && location.hostname !== 'localhost';

export async function startOffline(onUpdate) {
  if (!enabled) return;
  try {
    const registration = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    const check = () => {
      // Senza controller è la prima visita: non c'è nulla da aggiornare.
      if (!registration.waiting || !navigator.serviceWorker.controller) return;
      waiting = registration.waiting;
      onUpdate();
    };
    registration.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', check);
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) registration.update().catch(() => {}); // senza rete si riprova dopo
    });
    check();
    if (waiting) applyUpdate(); // scaricata la volta scorsa: si applica subito
  } catch (error) {
    console.warn('Uso senza connessione non disponibile', error);
  }
}
