export function detectPlatform() {
  const ua = navigator.userAgent || navigator.vendor || ''
  if (/android/i.test(ua)) return 'android'
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios'
  // iPadOS 13+ reports itself as a Mac; touch support gives it away
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return 'ios'
  return 'desktop'
}

export function detectStore(platform = detectPlatform()) {
  if (platform !== 'desktop') return platform
  return /Mac/i.test(navigator.userAgent || '') ? 'ios' : 'android'
}
