/**
 * Runs inline at the top of index.html, before CSS or the Vue app load.
 * Phones (Android / iOS): send the broker click to the API in the background and
 * go straight to the store, so no page is shown in between.
 * Computers / unknown devices: do nothing; the Vue app shows the card.
 */
import { detectPlatform } from './utils/device'
import { resolveInitialBroker } from './utils/broker'
import { storeUrlFor } from './utils/stores'
import { recordBrokerClick } from './utils/api'

try {
  const platform = detectPlatform()
  if (platform === 'android' || platform === 'ios') {
    const brokerId = resolveInitialBroker()
    recordBrokerClick(brokerId, platform) // request is dispatched now and finishes in the background
    window.__PP_REDIRECTED__ = true
    document.documentElement.classList.add('pp-redirecting')
    // replace(): the back button doesn't land on this blank page again
    window.location.replace(storeUrlFor(platform, brokerId))
  }
} catch (err) {
  // If anything goes wrong, the Vue app takes over and redirects/shows the card
  console.warn('[early-redirect]', err)
}
