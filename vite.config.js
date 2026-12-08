import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { buildSync } from 'esbuild'

/**
 * Puts src/early-redirect.js inline at the very top of <head>, so phones are sent
 * to the store before the Vue app (or anything else) loads.
 * It is bundled with the same utils/config as the app, so there is one copy of the logic.
 */
function earlyRedirect(env) {
  return {
    name: 'early-redirect',
    transformIndexHtml(html) {
      const { outputFiles } = buildSync({
        entryPoints: ['src/early-redirect.js'],
        bundle: true,
        write: false,
        format: 'iife',
        minify: true,
        target: 'es2017',
        define: { 'import.meta.env': JSON.stringify(env) },
      })
      // Keep a "</script" inside the code from ending the inline tag early
      const code = outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
      // Right after <meta charset>: before the stylesheet (which would delay it) and the app
      const charset = /<meta charset="[^"]*"\s*\/?>/i
      if (!charset.test(html)) throw new Error('early-redirect: <meta charset> not found in index.html')
      return html.replace(charset, (m) => `${m}\n    <script>${code}</script>`)
    },
  }
}

export default defineConfig(({ mode }) => ({
  // loadEnv reads .env files and VITE_* variables already set in the environment (e.g. CI)
  plugins: [vue(), earlyRedirect(loadEnv(mode, process.cwd(), 'VITE_'))],
  // Relative base so the build works on any host or sub-path (GitHub Pages, S3, Netlify...)
  base: './',
}))
