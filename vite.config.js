import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { buildSync } from 'esbuild'

// Inlines src/early-redirect.js into <head> so phones redirect before the app loads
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
      const code = outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
      const charset = /<meta charset="[^"]*"\s*\/?>/i
      if (!charset.test(html)) throw new Error('early-redirect: <meta charset> not found in index.html')
      return html.replace(charset, (m) => `${m}\n    <script>${code}</script>`)
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [vue(), earlyRedirect(loadEnv(mode, process.cwd(), 'VITE_'))],
  base: './',
}))
