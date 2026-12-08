# get-my-pp-app

A small Vue 3 + Vite landing page for the **Download the App** link that brokers share.

1. It reads the broker ID or mobile number from the link, e.g. `https://your-domain/?broker=BRK1234`.
   There is no input field: each broker shares their own link.
2. **On a phone the page opens the store instantly, showing only a spinner.** A small script inlined at
   the top of `index.html` (`src/early-redirect.js`) runs before CSS or the Vue app load: it sends the
   broker click to the backend API in the background (`keepalive`, so it completes after the page leaves),
   lets the spinner paint (one frame, about 30 ms; iOS Safari otherwise shows a blank page) and redirects. No tap needed.
   If the store hasn't opened after 30 s (e.g. an in-app browser blocked it), or the user comes back
   to the page, the card with the **Download the App** button is shown.
   On a computer or an unknown device, the card is shown straight away.
   Where it goes:
   - **Android** → Google Play
   - **iPhone / iPad** → App Store
   - **Computer** → card with the button: Mac → App Store, Windows/Linux → Google Play
3. It also attaches the broker ID to the store link.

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
| `VITE_ANDROID_PACKAGE` | Play Store package name (`com.brokerapp.mobile`) |
| `VITE_IOS_APP_STORE_URL` | App Store listing URL (`https://apps.apple.com/in/app/syndicate-by-propertypistol/id1461759639`) |
| `VITE_IOS_PROVIDER_TOKEN` | Optional. App Store Connect provider token (for campaign analytics) |
| `VITE_BROKER_API_URL` | Backend API that stores the broker click (POST, JSON) |
| `VITE_BROKER_API_KEY` | Optional. Only if the API needs a key. It is visible in the browser, so never use a secret one |
| `VITE_API_TIMEOUT_MS` | Give up on the API request after this long (default 10000). The redirect doesn't wait for it |

## Broker link format

Any of these query keys work: `broker`, `broker_id`, `brokerId`, `bid`, `ref`, `mobile`, `phone`.

```
https://your-domain/?broker=BRK1234
https://your-domain/?mobile=9876543210
```

Accepted values: 2–30 letters, numbers, `-` or `_`, or a 10-digit Indian mobile number (`+91`/`0` prefix allowed).
The page remembers the broker ID in `localStorage`, so it is kept if the user comes back without the parameter.
If there is no broker ID at all, the button still works but the API is not called.

## How the broker ID reaches you

| Platform | How |
|---|---|
| **Android** | Added to the Play Store URL as `referrer=utm_source=broker&utm_campaign=<id>&broker_id=<id>`. The Android app reads it on first launch with the [Play Install Referrer API](https://developer.android.com/google/play/installreferrer). |
| **iOS** | Apple does not pass custom data to the installed app. The ID is added as the campaign token `ct=<id>` (visible in App Store Connect → App Analytics). The backend API call is what records iOS clicks. |
| **Any** | `VITE_BROKER_API_URL` receives the click (below). |

## Backend API

Called once per visit when the button is tapped. Code: `src/utils/api.js`.
When the backend team shares the API contract, change the body/headers there to match.
The current request is:

```
POST {VITE_BROKER_API_URL}
Content-Type: application/json
Authorization: Bearer {VITE_BROKER_API_KEY}   (only if set)
```

```json
{
  "brokerId": "BRK1234",
  "platform": "android",
  "userAgent": "...",
  "pageUrl": "https://your-domain/?broker=BRK1234",
  "referrer": null,
  "clickedAt": "2026-12-08T10:00:00.000Z"
}
```

If the API is slow, fails or times out, the user is still sent to the store.
The API must allow CORS from the page's domain for `POST` with `Content-Type: application/json` (and `Authorization` if used).

## Project layout

```
src/
  config.js                  # reads the .env values
  components/DownloadCard.vue  # the card UI and click handling
  components/StoreIcon.vue
  utils/device.js            # Android / iOS / desktop detection (covers iPadOS)
  utils/broker.js            # read, check and remember the broker ID from the link
  utils/stores.js            # builds Play Store / App Store URLs
  utils/api.js               # backend API call that stores the broker click
  early-redirect.js          # inlined into index.html; sends phones to the store before anything loads
```

## Deploy

`npm run build` produces a static `dist/` folder. Host it anywhere: GitHub Pages, Netlify, Vercel, S3 + CloudFront or Nginx.
`base: './'` in `vite.config.js` keeps it working under a sub-path.

### GitHub Pages (shareable test link)

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Link: https://pratikpatil-prpl.github.io/get-my-pp-app/?broker=BRK1234

To set the broker API URL for this deployment, add a repository variable `VITE_BROKER_API_URL`
(Settings → Secrets and variables → Actions → Variables), then re-run the workflow.
