import type { ExpoConfig } from 'expo/config';

import brand from './brand.json';

const background = '#f9745f';

// Identifies the app on Android and iOS. Once people have it installed, changing it makes a different app.
const appId = 'com.jjotech.gogogauge';

// Android only updates to a higher number: 1.2.3 becomes 10203.
const version = '1.0.0';
const versionCode = version.split('.').reduce((code, part) => code * 100 + Number(part), 0);

const config: ExpoConfig = {
  name: brand.name,
  slug: brand.slug,
  version,
  orientation: 'default',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: { bundleIdentifier: appId, supportsTablet: true },
  android: {
    package: appId,
    versionCode,
    adaptiveIcon: { backgroundColor: background, foregroundImage: './assets/android-foreground.png' },
    // Without INTERNET the installed app has no way to send anything. The rest come from the project template.
    blockedPermissions: [
      'android.permission.INTERNET',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.VIBRATE',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.ACCESS_BACKGROUND_LOCATION',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_LOCATION',
      'android.permission.ACTIVITY_RECOGNITION',
    ],
  },
  web: { output: 'single', bundler: 'metro', favicon: './assets/favicon.png' },
  experiments: { baseUrl: `${brand.path}/app` },
  plugins: [
    'expo-font',
    [
      'expo-location',
      {
        locationWhenInUsePermission: `${brand.name} uses your location to work out your speed. It never leaves your device.`,
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        motionUsagePermission: false,
      },
    ],
  ],
};

export default config;
