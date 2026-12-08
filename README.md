# get-my-pp-app

A small Vue 3 + Vite landing page for the **Download the App** link that brokers share.

1. It reads the broker ID or mobile number from the link, e.g. `https://your-domain/?broker=BRK1234`.
   If the link has none, the card asks the user to enter one.
2. When the user taps **Download the App**, it detects the device:
   - **Android** → Google Play
   - **iPhone / iPad** → App Store
   - **Desktop** → shows both store buttons
3. It attaches the broker ID to the store link and, if you set a tracking endpoint, sends the click to your backend.

## Setup

```bash
npm install
cp .env.example .env   # then fill in the real values
npm run dev            # http://localhost:5173/?broker=BRK1234
npm run build          # static output in dist/
```

| Variable | What it is |
|---|---|
| `VITE_APP_NAME` | Name shown on the card |
| `VITE_ANDROID_PACKAGE` | Play Store package name, e.g. `com.company.app` |
| `VITE_IOS_APP_ID` | Numeric App Store ID (`apps.apple.com/app/id<ID>`) |
| `VITE_IOS_PROVIDER_TOKEN` | Optional. App Store Connect provider token (for campaign analytics) |
| `VITE_TRACKING_ENDPOINT` | Optional. URL that receives a JSON POST for every click |
| `VITE_REQUIRE_BROKER` | `true` = broker ID/number is required before downloading |

## Broker link format

Any of these query keys work: `broker`, `broker_id`, `brokerId`, `bid`, `ref`, `mobile`, `phone`.

```
https://your-domain/?broker=BRK1234
https://your-domain/?mobile=9876543210
```

Accepted values: 2–30 letters, numbers, `-` or `_`, or a 10-digit Indian mobile number (`+91`/`0` prefix allowed).
The page remembers the broker ID in `localStorage`, so it is kept if the user comes back without the parameter.

## How the broker ID reaches you

| Platform | How |
|---|---|
| **Android** | Added to the Play Store URL as `referrer=utm_source=broker&utm_campaign=<id>&broker_id=<id>`. The Android app reads it on first launch with the [Play Install Referrer API](https://developer.android.com/google/play/installreferrer). |
| **iOS** | Apple does not pass custom data to the installed app. The ID is added as the campaign token `ct=<id>` (visible in App Store Connect → App Analytics). To tie an iOS install to a broker, set `VITE_TRACKING_ENDPOINT` to record each click, or ask for the broker ID/number at sign-up in the app. |
| **Any** | `VITE_TRACKING_ENDPOINT` receives the click (below). |

Tracking payload (sent with `navigator.sendBeacon`, so it never delays the redirect):

```json
{
  "brokerId": "BRK1234",
  "platform": "android",
  "userAgent": "...",
  "pageUrl": "https://your-domain/?broker=BRK1234",
  "referrer": null,
  "timestamp": "2026-12-08T10:00:00.000Z"
}
```

If the endpoint is on another domain it must allow CORS for `POST` with `Content-Type: application/json`.

## Project layout

```
src/
  config.js                  # reads the .env values
  components/DownloadCard.vue  # the card UI and click handling
  components/StoreIcon.vue
  utils/device.js            # Android / iOS / desktop detection (covers iPadOS)
  utils/broker.js            # read, check and remember the broker ID
  utils/stores.js            # builds Play Store / App Store URLs
  utils/track.js             # optional click tracking
```

## Deploy

`npm run build` produces a static `dist/` folder. Host it anywhere: GitHub Pages, Netlify, Vercel, S3 + CloudFront or Nginx.
`base: './'` in `vite.config.js` keeps it working under a sub-path.
