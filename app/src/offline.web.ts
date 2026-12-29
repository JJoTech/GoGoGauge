import brand from '../brand.json';

/** Keeps the web app working with no signal. scripts/build.mjs writes sw.js. */
export function registerOffline() {
  if (__DEV__ || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register(`${brand.path}/app/sw.js`).catch(() => {});
}
