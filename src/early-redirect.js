import { detectPlatform } from './utils/device'
import { resolveInitialBroker } from './utils/broker'
import { storeUrlFor } from './utils/stores'
import { recordBrokerClick } from './utils/api'

try {
  const platform = detectPlatform()
  if (platform === 'android' || platform === 'ios') {
    const brokerId = resolveInitialBroker()
    const url = storeUrlFor(platform, brokerId)
    recordBrokerClick(brokerId, platform)
    window.__PP_REDIRECTED__ = true
    document.documentElement.classList.add('pp-redirecting')

    let gone = false
    const go = () => {
      if (gone) return
      gone = true
      window.location.href = url
    }
    // iOS Safari doesn't paint a page that navigates away before its first frame
    requestAnimationFrame(() => requestAnimationFrame(go))
    setTimeout(go, 300)
  }
} catch (err) {
  console.warn('[early-redirect]', err)
}
