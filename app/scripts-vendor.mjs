// Bundles libraries the sandbox exposes as globals (IIFE strings imported with ?raw)
import { build } from 'esbuild'
await build({
  stdin: { contents: "import * as z from 'zod'; window.z = z; window.__zod = z", resolveDir: '.', loader: 'js' },
  bundle: true, format: 'iife', minify: true, target: 'es2020', outfile: 'src/runner/vendor/zod.iife.js', legalComments: 'none',
})
console.log('zod bundled')
