const env = import.meta.env

export const CONFIG = {
  appName: env.VITE_APP_NAME || 'PP App',
  tagline:
    env.VITE_APP_TAGLINE ||
    'Download the app to explore properties, track leads and stay connected with your broker.',
  logoText: 'PP',
  logoUrl: '', // e.g. './logo.png' (put the file in /public)

  // Play Store: https://play.google.com/store/apps/details?id=<androidPackage>
  androidPackage: env.VITE_ANDROID_PACKAGE || 'com.brokerapp.mobile',
  // App Store listing URL
  iosAppStoreUrl:
    env.VITE_IOS_APP_STORE_URL ||
    'https://apps.apple.com/in/app/syndicate-by-propertypistol/id1461759639',
  iosProviderToken: env.VITE_IOS_PROVIDER_TOKEN || '',

  // Backend API that stores the broker click (shared by the backend team)
  brokerApiUrl: env.VITE_BROKER_API_URL || '',
  brokerApiKey: env.VITE_BROKER_API_KEY || '',
  apiTimeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 3000,

  // Query-string keys that can carry the broker ID/number, e.g. ?broker=BRK123
  brokerParamKeys: ['broker', 'broker_id', 'brokerId', 'bid', 'ref', 'mobile', 'phone'],
}
