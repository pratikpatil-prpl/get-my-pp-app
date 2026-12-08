<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../config'
import { detectPlatform, detectStore } from '../utils/device'
import { resolveInitialBroker } from '../utils/broker'
import { storeUrlFor } from '../utils/stores'
import { saveBrokerClick } from '../utils/api'
import StoreIcon from './StoreIcon.vue'

// Broker ID/number comes only from the shared link (or an earlier visit with that link)
const brokerId = resolveInitialBroker()
const platform = detectPlatform() // 'android' | 'ios' | 'desktop' (sent to the API)
const store = detectStore(platform) // 'android' -> Play Store, 'ios' -> App Store
const storeName = store === 'android' ? 'Google Play' : 'the App Store'
const storeUrl = storeUrlFor(store, brokerId)

// Phones are redirected automatically; computers / unknown devices see the card
const isPhone = platform === 'android' || platform === 'ios'
const autoRedirecting = ref(isPhone)
const loading = ref(false)
const showFallback = ref(false) // "Open store" link if the automatic redirect is blocked

const year = new Date().getFullYear()
let fallbackTimer

/** Saves the click once per browser session per broker, so a refresh doesn't count twice */
async function recordClick() {
  if (!brokerId) return
  const key = `pp_click_saved_${brokerId}`
  try { if (sessionStorage.getItem(key)) return } catch { /* ignore */ }
  const { ok } = await saveBrokerClick({ brokerId, platform })
  if (ok) try { sessionStorage.setItem(key, '1') } catch { /* ignore */ }
}

async function goToStore() {
  if (loading.value) return
  loading.value = true
  await recordClick() // waits for the API (max CONFIG.apiTimeoutMs)
  window.location.href = storeUrl
  // Some in-app browsers block automatic redirects: offer a tap after a short wait
  fallbackTimer = setTimeout(() => { showFallback.value = true }, CONFIG.fallbackDelayMs)
}

// Coming back from the store with the back button: don't bounce the user again,
// show the card with the button instead
function onPageShow(ev) {
  if (!ev.persisted) return
  clearTimeout(fallbackTimer)
  loading.value = false
  autoRedirecting.value = false
}

onMounted(() => {
  window.addEventListener('pageshow', onPageShow)
  if (isPhone) goToStore()
})
onBeforeUnmount(() => {
  window.removeEventListener('pageshow', onPageShow)
  clearTimeout(fallbackTimer)
})
</script>

<template>
  <main class="card">
    <div class="logo" aria-hidden="true">
      <img v-if="CONFIG.logoUrl" :src="CONFIG.logoUrl" alt="" />
      <!-- Simple "S" mark in the app's style; swap for the real icon via CONFIG.logoUrl -->
      <svg v-else viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="miter">
        <path d="M54 10H10v22h44v22H10" />
        <path d="M54 21H21" stroke-width="3" />
        <path d="M10 43h33" stroke-width="3" />
      </svg>
    </div>

    <h1>{{ CONFIG.appName }} <span class="by">{{ CONFIG.appBy }}</span></h1>

    <!-- Phone: loader while we save the click and open the store -->
    <template v-if="autoRedirecting">
      <div class="redirect" role="status" aria-live="polite">
        <span class="loader" aria-hidden="true" />
        <p class="redirect-text">Opening {{ storeName }}…</p>
      </div>
      <a v-if="showFallback" class="btn" :href="storeUrl">
        <StoreIcon :platform="store" />
        <span>Open {{ storeName }}</span>
      </a>
    </template>

    <!-- Computer / unknown device (or back from the store): the card with the button -->
    <template v-else>
      <p class="sub">{{ CONFIG.tagline }}</p>

      <div v-if="brokerId" class="broker-chip">
        Referred by broker: <strong>{{ brokerId }}</strong>
      </div>

      <button type="button" class="btn" :disabled="loading" @click="goToStore">
        <span v-if="loading" class="spinner" aria-hidden="true" />
        <StoreIcon v-else :platform="store" />
        <span>{{ loading ? 'Opening store…' : 'Download the App' }}</span>
      </button>

      <p class="device">You'll be taken to {{ storeName }}.</p>
    </template>

    <p class="footer">© {{ year }} PropertyPistol</p>
  </main>
</template>
