import { CONFIG } from '../config'

const STORAGE_KEY = 'pp_broker_id'

export const sanitizeBroker = (v) => (v || '').trim().replace(/\s+/g, '')

export function isValidBroker(v) {
  if (!v) return false
  const phone = v.replace(/[\s-]/g, '')
  if (/^(\+?91|0)?[6-9]\d{9}$/.test(phone)) return true
  return /^[A-Za-z0-9_-]{2,30}$/.test(v)
}

export function getBrokerFromUrl() {
  const params = new URLSearchParams(window.location.search)
  for (const key of CONFIG.brokerParamKeys) {
    const v = sanitizeBroker(params.get(key))
    if (v) return v
  }
  return ''
}

export function loadSavedBroker() {
  try { return localStorage.getItem(STORAGE_KEY) || '' } catch { return '' }
}

export function saveBroker(id) {
  try { localStorage.setItem(STORAGE_KEY, id) } catch {}
}

export function resolveInitialBroker() {
  const fromUrl = getBrokerFromUrl()
  if (fromUrl && isValidBroker(fromUrl)) {
    saveBroker(fromUrl)
    return fromUrl
  }
  return loadSavedBroker()
}
