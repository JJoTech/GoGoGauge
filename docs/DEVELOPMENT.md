# Working on GoGoGauge

One Expo TypeScript app for Android and the web, plus a landing page with a working speedometer.

| Path | What it is |
| --- | --- |
| `app/` | The Expo app |
| `app/src/core/` | Units, GPS smoothing, permission handling. Shared with the landing page |
| `site/` | Landing page (Vite, no framework) |
| `scripts/build.mjs` | Builds both into `dist/`: landing page at `/GoGoGauge/`, installable app at `/GoGoGauge/app/` |
| `wrangler.jsonc` | Cloudflare Worker that serves `dist/` |

```sh
npm install
npm run check       # types and tests
npm run dev:app     # Expo, for a phone or simulator
npm run dev:site    # landing page
npm run preview     # production build on a local Worker
npm run deploy      # check, build, deploy to Cloudflare
```

This repository uses Git's SHA-256 object format, so you need Git 2.29 or later.

## Deploying

Every push to `main` is checked, built and deployed by `.github/workflows/deploy.yml`. In the repository's `production` environment, add the secrets `CLOUDFLARE_API_TOKEN` (from Cloudflare's "Edit Cloudflare Workers" template, with the `jjotech.uk` zone included) and `CLOUDFLARE_ACCOUNT_ID`.

## Privacy

Location is only read while the app is on screen, and is never stored or sent. The website's Content Security Policy blocks requests to any other host. Theme, animation and unit are saved on the device.

## Releasing the Android app

Raise `version` in `app/app.config.ts` and merge. `.github/workflows/android.yml` then builds, signs and publishes the APK that the landing page links to. In the same `production` environment, add the secrets `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD`. The key must be RSA, 2048 bits or more, because Google Play takes no other kind. Keep a copy of it: without it, installed apps can't be updated.

The same workflow run also makes `gogogauge-play-v1.2.3`, a signed bundle (.aab) to upload in Play Console. It is built with `EXPO_PUBLIC_STORE=play`, which leaves out the tip button, because Google Play only allows its own billing for tips.

The display name lives in `app/brand.json`. The app ID can't change after a release.
