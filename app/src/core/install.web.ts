import type { Installer, InstallState } from './installer';

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const INSTALL_STEPS = {
  android:
    'Open the browser menu, then tap Install or Add to home screen. If neither is there, choose Open in browser from that menu first.',
  iphone: 'Tap Share, then Add to Home Screen. If it is not there, open this page in your browser first.',
  computer: 'Click the install icon in the address bar, or look for Install in the browser menu.',
};
export type Platform = keyof typeof INSTALL_STEPS;

function detectPlatform(): Platform {
  const agent = navigator.userAgent;
  if (/android/i.test(agent)) return 'android';
  // iPads say they are Macs, but no Mac has a touch screen.
  if (/iphone|ipad|ipod/i.test(agent) || (/macintosh/i.test(agent) && navigator.maxTouchPoints > 1)) return 'iphone';
  return 'computer';
}
export const platform = detectPlatform();

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

const openedAsApp =
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
let state: InstallState = openedAsApp ? 'installed' : 'available';
let pending: InstallEvent | null = null;

// Browsers send this once, soon after loading, and only if they have an install dialog.
addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  pending = event as InstallEvent;
  state = 'available';
  changed();
});
addEventListener('appinstalled', () => {
  pending = null;
  state = 'installed';
  changed();
});

export const installer: Installer = {
  state: () => state,
  steps: INSTALL_STEPS[platform],

  async prompt() {
    const event = pending;
    if (!event) return false;
    // Each event can open the dialog only once.
    pending = null;
    await event.prompt();
    await event.userChoice;
    return true;
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
