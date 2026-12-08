const env = import.meta.env

export const CONFIG = {
  appName: env.VITE_APP_NAME || 'Syndicate',
  appBy: env.VITE_APP_BY || 'by PropertyPistol',
  tagline: env.VITE_APP_TAGLINE || 'Real Estate at your fingertips',
  // Leave empty to use the built-in orange "S" mark; or put the real icon in /public and set e.g. './logo.png'
  logoUrl: '',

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
  // Give up on the API request after this long (it keeps running in the background after the redirect)
  apiTimeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10000,
  // Longest we hold the user before redirecting while the API answers (ms)
  redirectWaitMs: 400,
  // Phones: if the store still hasn't opened after this long, show the card with the button
  fallbackDelayMs: 12000,

  // Query-string keys that can carry the broker ID/number, e.g. ?broker=BRK123
  brokerParamKeys: ['broker', 'broker_id', 'brokerId', 'bid', 'ref', 'mobile', 'phone'],
}
