const env = import.meta.env

export const CONFIG = {
  appName: env.VITE_APP_NAME || 'PP App',
  tagline:
    env.VITE_APP_TAGLINE ||
    'Download the app to explore properties, track leads and stay connected with your broker.',
  logoText: 'PP',
  logoUrl: '', // e.g. './logo.png' (put the file in /public)

  androidPackage: env.VITE_ANDROID_PACKAGE || 'com.example.ppapp',
  iosAppId: env.VITE_IOS_APP_ID || '0000000000',
  iosProviderToken: env.VITE_IOS_PROVIDER_TOKEN || '',

  trackingEndpoint: env.VITE_TRACKING_ENDPOINT || '',
  requireBroker: (env.VITE_REQUIRE_BROKER ?? 'true') !== 'false',

  // Query-string keys that can carry the broker ID/number, e.g. ?broker=BRK123
  brokerParamKeys: ['broker', 'broker_id', 'brokerId', 'bid', 'ref', 'mobile', 'phone'],

  redirectDelayMs: 350,
}
