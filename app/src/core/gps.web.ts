import type { Gps } from './speedometer';

async function permission() {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state;
  } catch {
    return null;
  }
}

// expo-location cannot ask browsers for high accuracy or report watch errors, so the web
// build and the landing page talk to the browser directly.
export const gps: Gps = {
  async isAllowed() {
    return (await permission()) === 'granted';
  },

  async watch(onFix, onProblem) {
    if (!('geolocation' in navigator)) {
      onProblem('unsupported');
      return () => {};
    }
    const id = navigator.geolocation.watchPosition(
      ({ coords, timestamp }) =>
        onFix({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          speed: coords.speed,
          timestamp,
        }),
      // Timeouts and lost signal recover by themselves; only a refusal ends the watch.
      (error) => {
        if (error.code !== error.PERMISSION_DENIED) return;
        // Chrome on Android also reports a refusal when another app's overlay hid its prompt.
        void permission().then((state) => onProblem(state === 'prompt' ? 'unanswered' : 'blocked'));
      },
      { enableHighAccuracy: true, maximumAge: 0 },
    );
    return () => navigator.geolocation.clearWatch(id);
  },
};
