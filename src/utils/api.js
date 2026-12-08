import { CONFIG } from '../config'

/**
 * Saves the broker click through the backend API.
 *
 * When the backend team shares the API, adjust only:
 *   - VITE_BROKER_API_URL (and VITE_BROKER_API_KEY if they need one) in .env
 *   - the request body / headers below to match their contract
 *
 * Never throws, and gives up after CONFIG.apiTimeoutMs so the user
 * always reaches the store even if the API is slow or down.
 * Returns { ok, data } so the response can be used if needed.
 */
export async function saveBrokerClick({ brokerId, platform }) {
  if (!CONFIG.brokerApiUrl) return { ok: false, data: null }

  const body = {
    brokerId,
    platform, // 'android' | 'ios' | 'desktop'
    userAgent: navigator.userAgent,
    pageUrl: window.location.href,
    referrer: document.referrer || null,
    clickedAt: new Date().toISOString(),
  }

  const headers = { 'Content-Type': 'application/json' }
  if (CONFIG.brokerApiKey) headers.Authorization = `Bearer ${CONFIG.brokerApiKey}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), CONFIG.apiTimeoutMs)

  try {
    const res = await fetch(CONFIG.brokerApiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
      keepalive: true, // lets the request finish even after we navigate to the store
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) console.warn('[broker-api] failed', res.status, data)
    return { ok: res.ok, data }
  } catch (err) {
    console.warn('[broker-api] error', err)
    return { ok: false, data: null }
  } finally {
    clearTimeout(timer)
  }
}

/** Saves the click once per browser session per broker, so a refresh doesn't count twice */
export async function recordBrokerClick(brokerId, platform) {
  if (!brokerId) return
  const key = `pp_click_saved_${brokerId}`
  try { if (sessionStorage.getItem(key)) return } catch { /* ignore */ }
  const { ok } = await saveBrokerClick({ brokerId, platform })
  if (ok) try { sessionStorage.setItem(key, '1') } catch { /* ignore */ }
}
