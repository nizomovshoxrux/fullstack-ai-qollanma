import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { tsLibs } from './tslibs.mjs'
const nm = p => fileURLToPath(new URL('./node_modules/' + p, import.meta.url))

// tip fayllari (TypeScript, DOM, Vue, Zod) yig‘ish paytida node_modules’dan olinadi
const tsLibsPlugin = () => ({
  name: 'ts-libs',
  resolveId: id => (id === 'virtual:ts-libs' ? '\0ts-libs' : null),
  load: id => (id === '\0ts-libs' ? 'export default ' + JSON.stringify(tsLibs()) : null),
})

export default defineConfig(({ mode }) => ({
  plugins: [vue(), tsLibsPlugin()],
  // mustaqil versiya: /api so‘rovlari lokal backend’ga (npm run dev:web / preview:web)
  server: { proxy: { '/api': { target: process.env.API_PROXY || 'http://localhost:3000', changeOrigin: false } } },
  preview: {
    proxy: { '/api': { target: process.env.API_PROXY || 'http://localhost:3000', changeOrigin: false } },
    // nginx bilan bir xil CSP — lokal tekshiruv uchun (CSP=1 npm run preview:web)
    headers: process.env.CSP ? { 'Content-Security-Policy': process.env.CSP } : {},
  },
  base: './',
  resolve: { alias: [
    // o‘z serverimizdagi versiyalar (standalone, pages) shriftlarni o‘zi beradi (CSP font-src 'self'); artifact — Google Fonts orqali
    { find: /^@fonts$/, replacement: fileURLToPath(new URL(mode === 'standalone' || mode === 'pages' ? './src/styles/fonts.css' : './src/styles/fonts-none.css', import.meta.url)) },
    { find: /^@lib\/vue-runtime(?=\?|$)/, replacement: nm('vue/dist/vue.runtime.global.prod.js') },
    { find: /^@lib\/marked(?=\?|$)/, replacement: nm('marked/lib/marked.umd.js') },
    { find: /^@lib\/dompurify(?=\?|$)/, replacement: nm('dompurify/dist/purify.min.js') },
    { find: /^@lib\/tailwind(?=\?|$)/, replacement: nm('@tailwindcss/browser/dist/index.global.js') },
    { find: /^@lib\/compiler-sfc(?=\?|$)/, replacement: nm('@vue/compiler-sfc/dist/compiler-sfc.esm-browser.js') },
    // PostgreSQL 19 (PGlite) fayllari — worker ularni o‘zi yuklaydi (3-tom SQL mashqlari)
    { find: /^@lib\/pglite-wasm(?=\?|$)/, replacement: nm('@electric-sql/pglite/dist/pglite.wasm') },
    { find: /^@lib\/pglite-initdb(?=\?|$)/, replacement: nm('@electric-sql/pglite/dist/initdb.wasm') },
    { find: /^@lib\/pglite-data(?=\?|$)/, replacement: nm('@electric-sql/pglite/dist/pglite.data') },
  ] },
  optimizeDeps: { exclude: ['@electric-sql/pglite', ...['marked', 'dompurify', 'vue-runtime', 'tailwind'].map(n => '@lib/' + n + '?raw')] }, // ?raw — matn: dev server uni modulga aylantirmasin
  worker: { format: 'es', plugins: () => [tsLibsPlugin()] },
  define: { __VUE_OPTIONS_API__: true, __VUE_PROD_DEVTOOLS__: false, __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2022',
    // light-dark() brauzerning o‘ziga qolsin: Lightning CSS uni o‘zgaruvchilarga aylantirsa, mavzuni JS orqali almashtirish ishlamaydi
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    modulePreload: { polyfill: false },
    cssCodeSplit: false,
    chunkSizeWarningLimit: 3000,
    rolldownOptions: { input: { index: 'index.html', ...(process.env.RUNTEST ? { rt: 'rt.html' } : {}) },
      // claude.ai versiyasi: simulyatsiyalar va vidjetlar ikkita faylga yig‘iladi — har yangilashda yuzlab emas, bir nechta fayl almashadi
      ...(mode === 'production' && !process.env.RUNTEST ? { output: { codeSplitting: { includeDependenciesRecursively: false, groups: [
        { name: 'sahnalar', test: /src[\\/]sim[\\/](?:scenes|missions)[\\/]/ },
        { name: 'vidjetlar', test: /src[\\/]sim[\\/]widgets[\\/]/ },
      ] } } } : {}),
    },
  },
}))
