<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../config'
import { detectPlatform, detectStore } from '../utils/device'
import { resolveInitialBroker } from '../utils/broker'
import { storeUrlFor } from '../utils/stores'
import { saveBrokerClick } from '../utils/api'
import StoreIcon from './StoreIcon.vue'

const platform = detectPlatform() // device type sent to the API
const store = detectStore(platform) // 'android' -> Play Store, 'ios' -> App Store
// Broker ID/number comes only from the shared link (or an earlier visit with that link)
const brokerId = resolveInitialBroker()

const loading = ref(false)
let saved = false // call the API once per page visit

const deviceText =
  store === 'android'
    ? "You'll be taken to Google Play."
    : "You'll be taken to the App Store."

const year = new Date().getFullYear()

async function recordClick(forPlatform) {
  if (saved || !brokerId) return
  saved = true
  await saveBrokerClick({ brokerId, platform: forPlatform })
}

async function onDownload() {
  if (loading.value) return

  loading.value = true
  await recordClick(platform) // waits for the API (max CONFIG.apiTimeoutMs)
  window.location.href = storeUrlFor(store, brokerId)
}

// Coming back from the store via the back button (bfcache): reset the button
const onPageShow = (ev) => { if (ev.persisted) loading.value = false }
onMounted(() => window.addEventListener('pageshow', onPageShow))
onBeforeUnmount(() => window.removeEventListener('pageshow', onPageShow))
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
    <p class="sub">{{ CONFIG.tagline }}</p>

    <div v-if="brokerId" class="broker-chip">
      Referred by broker: <strong>{{ brokerId }}</strong>
    </div>

    <button type="button" class="btn" :disabled="loading" @click="onDownload">
      <span v-if="loading" class="spinner" aria-hidden="true" />
      <StoreIcon v-else :platform="store" />
      <span>{{ loading ? 'Opening store…' : 'Download the App' }}</span>
    </button>


    <p class="device">{{ deviceText }}</p>
    <p class="footer">© {{ year }} PropertyPistol</p>
  </main>
</template>
