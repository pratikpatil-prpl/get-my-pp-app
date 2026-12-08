import { CONFIG } from '../config'

/** Sends the click to your backend. Fire-and-forget: it never blocks the redirect. */
export function trackDownloadClick(brokerId, platform) {
  if (!CONFIG.trackingEndpoint) return
  const payload = JSON.stringify({
    brokerId: brokerId || null,
    platform,
    userAgent: navigator.userAgent,
    pageUrl: window.location.href,
    referrer: document.referrer || null,
    timestamp: new Date().toISOString(),
  })
  try {
    // sendBeacon survives the page navigating away to the store
    if (navigator.sendBeacon?.(CONFIG.trackingEndpoint, new Blob([payload], { type: 'application/json' }))) return
    fetch(CONFIG.trackingEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {})
  } catch { /* ignore */ }
}
