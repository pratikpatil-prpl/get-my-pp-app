<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../config'
import { detectPlatform, detectStore } from '../utils/device'
import { resolveInitialBroker } from '../utils/broker'
import { storeUrlFor } from '../utils/stores'
import { recordBrokerClick } from '../utils/api'
import StoreIcon from './StoreIcon.vue'

// Broker ID/number comes only from the shared link (or an earlier visit with that link)
const brokerId = resolveInitialBroker()
const platform = detectPlatform() // 'android' | 'ios' | 'desktop' (sent to the API)
const store = detectStore(platform) // 'android' -> Play Store, 'ios' -> App Store
const storeName = store === 'android' ? 'Google Play' : 'the App Store'
const storeUrl = storeUrlFor(store, brokerId)

// Phones are sent to the store by src/early-redirect.js before this app even loads,
// so on a phone this shows only a spinner. The card is shown on computers / unknown devices,
// or on a phone if the store didn't open.
const isPhone = platform === 'android' || platform === 'ios'
const showCard = ref(!isPhone)
const loading = ref(false)

const year = new Date().getFullYear()
let fallbackTimer
let leftPage = false // true once the store app took over (page hidden)

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function goToStore() {
  if (loading.value) return
  loading.value = true
  // Don't hold the user on this page: the API request is sent with keepalive, so it
  // finishes in the background. Redirect as soon as it answers or after a short wait.
  await Promise.race([recordBrokerClick(brokerId, platform), wait(CONFIG.redirectWaitMs)])
  window.location.href = storeUrl
  startFallbackTimer()
}

function startFallbackTimer() {
  clearTimeout(fallbackTimer)
  fallbackTimer = setTimeout(showFallbackCard, CONFIG.fallbackDelayMs)
}

function showFallbackCard() {
  clearTimeout(fallbackTimer)
  document.documentElement.classList.remove('pp-redirecting')
  loading.value = false
  showCard.value = true
}

// iOS keeps this page open behind the App Store. When the user switches back,
// show the card instead of a spinner that never ends.
function onVisibilityChange() {
  if (document.visibilityState === 'hidden') leftPage = true
  else if (leftPage) showFallbackCard()
}
// Back button from the store (page restored from cache): don't bounce them again
function onPageShow(ev) {
  if (ev.persisted) showFallbackCard()
}

onMounted(() => {
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pageshow', onPageShow)
  if (!isPhone) return
  if (window.__PP_REDIRECTED__) startFallbackTimer() // early script already sent them to the store
  else goToStore() // early script didn't run: redirect from here instead
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('pageshow', onPageShow)
  clearTimeout(fallbackTimer)
})
</script>

<template>
  <!-- Phone, redirecting: just the spinner (same as the one in index.html) -->
  <div v-if="!showCard" class="pp-loader-wrap" role="status" aria-label="Opening store">
    <span class="pp-loader" aria-hidden="true" />
  </div>

  <!-- Computer / unknown device, or the store didn't open: the card with the button -->
  <main v-else class="card">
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
    <p class="sub">{{ CONFIG.tagline }}</p>


    <button type="button" class="btn" :disabled="loading" @click="goToStore">
      <span v-if="loading" class="spinner" aria-hidden="true" />
      <StoreIcon v-else :platform="store" />
      <span>{{ loading ? 'Opening store…' : 'Download the App' }}</span>
    </button>

    <p class="device">You'll be taken to {{ storeName }}.</p>
    <p class="footer">© {{ year }} PropertyPistol</p>
  </main>
</template>
