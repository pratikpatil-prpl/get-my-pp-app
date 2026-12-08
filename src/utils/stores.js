import { CONFIG } from '../config'

/** Play Store link; the broker ID can be read in the app through the Play Install Referrer API */
export function playStoreUrl(brokerId) {
  let url = `https://play.google.com/store/apps/details?id=${encodeURIComponent(CONFIG.androidPackage)}`
  if (brokerId) {
    const referrer = `utm_source=broker&utm_medium=referral&utm_campaign=${brokerId}&broker_id=${brokerId}`
    url += `&referrer=${encodeURIComponent(referrer)}`
  }
  return url
}

/** App Store link; "ct" (campaign token) shows up in App Store Connect analytics */
export function appStoreUrl(brokerId) {
  const url = new URL(`https://apps.apple.com/app/id${encodeURIComponent(CONFIG.iosAppId)}`)
  if (CONFIG.iosProviderToken) url.searchParams.set('pt', CONFIG.iosProviderToken)
  if (brokerId) url.searchParams.set('ct', brokerId.slice(0, 40))
  return url.toString()
}

export const storeUrlFor = (platform, brokerId) =>
  platform === 'android' ? playStoreUrl(brokerId) : appStoreUrl(brokerId)
