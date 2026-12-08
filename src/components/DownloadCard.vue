<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../config'
import { detectPlatform } from '../utils/device'
import { resolveInitialBroker } from '../utils/broker'
import { appStoreUrl, playStoreUrl, storeUrlFor } from '../utils/stores'
import { saveBrokerClick } from '../utils/api'
import StoreIcon from './StoreIcon.vue'

const platform = detectPlatform()
// Broker ID/number comes only from the shared link (or an earlier visit with that link)
const brokerId = resolveInitialBroker()

const loading = ref(false)
const showStores = ref(false)
let saved = false // call the API once per page visit

const deviceText = {
  android: "Android device detected: you'll go to Google Play.",
  ios: "iPhone/iPad detected: you'll go to the App Store.",
  desktop: 'Open this page on your phone, or pick a store below.',
}[platform]

const playHref = playStoreUrl(brokerId)
const iosHref = appStoreUrl(brokerId)
const year = new Date().getFullYear()

async function recordClick(forPlatform) {
  if (saved || !brokerId) return
  saved = true
  await saveBrokerClick({ brokerId, platform: forPlatform })
}

async function onDownload() {
  if (loading.value) return

  if (platform === 'desktop') {
    showStores.value = true
    recordClick('desktop')
    return
  }

  loading.value = true
  await recordClick(platform) // waits for the API (max CONFIG.apiTimeoutMs)
  window.location.href = storeUrlFor(platform, brokerId)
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
      <template v-else>{{ CONFIG.logoText }}</template>
    </div>

    <h1>Get the {{ CONFIG.appName }}</h1>
    <p class="sub">{{ CONFIG.tagline }}</p>

    <div v-if="brokerId" class="broker-chip">
      Referred by broker: <strong>{{ brokerId }}</strong>
    </div>

    <button type="button" class="btn" :disabled="loading" @click="onDownload">
      <span v-if="loading" class="spinner" aria-hidden="true" />
      <StoreIcon v-else :platform="platform" />
      <span>{{ loading ? 'Opening store…' : 'Download the App' }}</span>
    </button>

    <!-- On desktop we show both stores; the links still carry the broker ID -->
    <div v-if="showStores" class="stores">
      <a :href="playHref" target="_blank" rel="noopener">
        <StoreIcon platform="android" /> Google Play
      </a>
      <a :href="iosHref" target="_blank" rel="noopener">
        <StoreIcon platform="ios" /> App Store
      </a>
    </div>

    <p class="device">{{ deviceText }}</p>
    <p class="footer">© {{ year }} {{ CONFIG.appName }}</p>
  </main>
</template>
