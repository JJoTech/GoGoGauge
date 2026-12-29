import * as Location from 'expo-location';

import type { Gps } from './speedometer';

const nothing = () => {};

const isPrecise = (permission: Location.LocationPermissionResponse) =>
  permission.granted && permission.android?.accuracy !== 'coarse';

export const gps: Gps = {
  async isAllowed() {
    return isPrecise(await Location.getForegroundPermissionsAsync());
  },

  async watch(onFix, onProblem) {
    try {
      // Asking makes Android pause and resume the app even when there is nothing to ask. The app
      // starts the GPS on resume, so asking every time would restart it forever.
      let permission = await Location.getForegroundPermissionsAsync();
      if (!isPrecise(permission)) permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        onProblem(permission.canAskAgain ? 'denied' : 'blocked');
        return nothing;
      }
      if (!isPrecise(permission)) {
        onProblem('imprecise');
        return nothing;
      }
      if (!(await Location.hasServicesEnabledAsync())) {
        onProblem('off');
        return nothing;
      }
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 500,
          distanceInterval: 0,
          // Offers network location, which speed does not need.
          mayShowUserSettingsDialog: false,
        },
        ({ coords, timestamp }) =>
          onFix({
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
            speed: coords.speed,
            timestamp,
          }),
        () => onProblem('off'),
      );
      return () => subscription.remove();
    } catch {
      onProblem('off');
      return nothing;
    }
  },
};
