<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../config'
import { detectPlatform } from '../utils/device'
import { isValidBroker, resolveInitialBroker, sanitizeBroker, saveBroker } from '../utils/broker'
import { appStoreUrl, playStoreUrl, storeUrlFor } from '../utils/stores'
import { trackDownloadClick } from '../utils/track'
import StoreIcon from './StoreIcon.vue'

const platform = detectPlatform()

const brokerId = ref(resolveInitialBroker())
const editing = ref(!brokerId.value)
const input = ref(brokerId.value)
const invalid = ref(false)
const loading = ref(false)
const showStores = ref(false)
const inputEl = ref(null)

const deviceText = {
  android: "Android device detected: you'll go to Google Play.",
  ios: "iPhone/iPad detected: you'll go to the App Store.",
  desktop: 'Open this page on your phone, or pick a store below.',
}[platform]

const playHref = computed(() => playStoreUrl(brokerId.value))
const iosHref = computed(() => appStoreUrl(brokerId.value))
const year = new Date().getFullYear()

async function startEditing() {
  input.value = brokerId.value
  editing.value = true
  await nextTick()
  inputEl.value?.focus()
}

/** Checks the typed broker ID. Returns false (and shows the error) if it can't be used. */
function commitBroker() {
  if (!editing.value) return true
  const v = sanitizeBroker(input.value)
  if (!v && !CONFIG.requireBroker) {
    brokerId.value = ''
    return true
  }
  if (!isValidBroker(v)) {
    invalid.value = true
    inputEl.value?.focus()
    return false
  }
  brokerId.value = v
  saveBroker(v)
  return true
}

function onDownload() {
  if (!commitBroker()) return

  if (platform === 'desktop') {
    showStores.value = true
    trackDownloadClick(brokerId.value, 'desktop')
    return
  }

  loading.value = true
  trackDownloadClick(brokerId.value, platform)
  const target = storeUrlFor(platform, brokerId.value)
  setTimeout(() => { window.location.href = target }, CONFIG.redirectDelayMs)
  setTimeout(() => { loading.value = false }, 4000)
}

function onStoreLink(e, store) {
  if (!commitBroker()) { e.preventDefault(); return }
  trackDownloadClick(brokerId.value, `desktop->${store}`)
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

    <!-- The broker ID came in the link or from an earlier visit -->
    <div v-if="!editing" class="broker-chip">
      <span>Referred by broker: <strong>{{ brokerId }}</strong></span>
      <button type="button" class="link-btn" @click="startEditing">Change</button>
    </div>

    <form novalidate @submit.prevent="onDownload">
      <div v-if="editing" class="field" :class="{ invalid }">
        <label for="brokerInput">
          Broker ID or mobile number<span v-if="!CONFIG.requireBroker" class="optional"> (optional)</span>
        </label>
        <input
          id="brokerInput"
          ref="inputEl"
          v-model="input"
          type="text"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          maxlength="30"
          placeholder="e.g. BRK1234 or 9876543210"
          @input="invalid = false"
        />
        <div v-if="invalid" class="error">Enter a valid broker ID or 10-digit mobile number.</div>
        <div v-else class="hint">Enter the ID or mobile number of the broker who referred you.</div>
      </div>

      <button type="submit" class="btn" :class="{ loading }" :disabled="loading">
        <span v-if="loading" class="spinner" aria-hidden="true" />
        <StoreIcon v-else :platform="platform" />
        <span>{{ loading ? 'Opening store…' : 'Download the App' }}</span>
      </button>
    </form>

    <!-- On desktop we show both stores; the links still carry the broker ID -->
    <div v-if="showStores" class="stores">
      <a :href="playHref" target="_blank" rel="noopener" @click="onStoreLink($event, 'android')">
        <StoreIcon platform="android" /> Google Play
      </a>
      <a :href="iosHref" target="_blank" rel="noopener" @click="onStoreLink($event, 'ios')">
        <StoreIcon platform="ios" /> App Store
      </a>
    </div>

    <p class="device">{{ deviceText }}</p>
    <p class="footer">© {{ year }} {{ CONFIG.appName }}</p>
  </main>
</template>
