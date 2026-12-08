import { CONFIG } from '../config'

// Adjust the body/headers here to match the backend API contract
export async function saveBrokerClick({ brokerId, platform }) {
  if (!CONFIG.brokerApiUrl) return { ok: false, data: null }

  const body = {
    brokerId,
    platform,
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
      keepalive: true, // survives the redirect to the store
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

export async function recordBrokerClick(brokerId, platform) {
  if (!brokerId) return
  const key = `pp_click_saved_${brokerId}`
  try { if (sessionStorage.getItem(key)) return } catch {}
  const { ok } = await saveBrokerClick({ brokerId, platform })
  if (ok) try { sessionStorage.setItem(key, '1') } catch {}
}
