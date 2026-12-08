const env = import.meta.env

export const CONFIG = {
  appName: env.VITE_APP_NAME || 'Syndicate',
  appBy: env.VITE_APP_BY || 'by PropertyPistol',
  tagline: env.VITE_APP_TAGLINE || 'Real Estate at your fingertips',
  logoUrl: '',

  androidPackage: env.VITE_ANDROID_PACKAGE || 'com.brokerapp.mobile',
  iosAppStoreUrl:
    env.VITE_IOS_APP_STORE_URL ||
    'https://apps.apple.com/in/app/syndicate-by-propertypistol/id1461759639',
  iosProviderToken: env.VITE_IOS_PROVIDER_TOKEN || '',

  brokerApiUrl: env.VITE_BROKER_API_URL || '',
  brokerApiKey: env.VITE_BROKER_API_KEY || '',
  apiTimeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10000,
  redirectWaitMs: 400,
  fallbackDelayMs: 30000,

  brokerParamKeys: ['broker', 'broker_id', 'brokerId', 'bid', 'ref', 'mobile', 'phone'],
}
