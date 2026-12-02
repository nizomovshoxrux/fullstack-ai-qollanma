// Bundles libraries the sandbox exposes as globals (IIFE strings imported with ?raw)
import { build } from 'esbuild'
await build({
  stdin: { contents: "import * as z from 'zod'; window.z = z; window.__zod = z", resolveDir: '.', loader: 'js' },
  bundle: true, format: 'iife', minify: true, target: 'es2020', outfile: 'src/runner/vendor/zod.iife.js', legalComments: 'none',
})
console.log('zod bundled')
await build({
  stdin: { contents: "import { load, dump, CORE_SCHEMA, mergeTag } from 'js-yaml'; const schema = CORE_SCHEMA.withTags(mergeTag); window.YAML = { parse: s => load(s, { schema }), dump: v => dump(v) }", resolveDir: '.', loader: 'js' },
  bundle: true, format: 'iife', minify: true, target: 'es2020', outfile: 'src/runner/vendor/yaml.iife.js', legalComments: 'none',
})
console.log('js-yaml bundled')
