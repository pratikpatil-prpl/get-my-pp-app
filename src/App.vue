<script setup>
import { onMounted } from 'vue'
import { CONFIG } from './config'
import DownloadCard from './components/DownloadCard.vue'

onMounted(() => { document.title = `Download ${CONFIG.appName} ${CONFIG.appBy}` })
</script>

<template>
  <DownloadCard />
</template>
