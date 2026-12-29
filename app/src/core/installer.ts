export type InstallState = 'available' | 'installed';

/** Puts the web app on the home screen. The landing page and the app's settings share it. */
export interface Installer {
  state(): InstallState;
  /** Opens the browser's install dialog. Returns false if the browser has none to show. */
  prompt(): Promise<boolean>;
  /** How to install by hand on this device. */
  steps: string;
  subscribe(listener: () => void): () => void;
}
