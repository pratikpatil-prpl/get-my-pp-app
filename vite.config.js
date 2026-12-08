import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // Relative base so the build works on any host or sub-path (GitHub Pages, S3, Netlify...)
  base: './',
})
