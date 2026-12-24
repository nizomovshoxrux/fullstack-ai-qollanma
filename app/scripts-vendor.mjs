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
// MCP TypeScript SDK v2 (server + client), zod — sandbox’dagi window.__zod
const zodGlobal = { name: 'zod-global', setup(b) {
  b.onResolve({ filter: /^zod(\/.*)?$/ }, a => ({ path: a.path, namespace: 'zg' }))
  b.onLoad({ filter: /.*/, namespace: 'zg' }, () => ({ contents: 'module.exports = window.__zod', loader: 'js' }))
} }
await build({
  stdin: { contents: "import { McpServer, ResourceTemplate, InMemoryTransport } from '@modelcontextprotocol/server'; import { Client } from '@modelcontextprotocol/client'; window.__mcp = { McpServer, ResourceTemplate, Client, InMemoryTransport }", resolveDir: '.', loader: 'js' },
  bundle: true, format: 'iife', minify: true, target: 'es2020', outfile: 'src/runner/vendor/mcp.iife.js', legalComments: 'none', platform: 'browser', plugins: [zodGlobal],
})
console.log('mcp bundled')
// React 19 (development: foydali ogohlantirishlari bilan) — 1-tom, 11-bob mashqlari uchun
await build({
  stdin: { contents: "import * as React from 'react'; import * as D from 'react-dom'; import { createRoot } from 'react-dom/client'; window.React = React; window.ReactDOM = { ...D, createRoot }; window.__mods = Object.assign(window.__mods || {}, { react: { ...React, default: React }, 'react-dom': { ...D, default: D }, 'react-dom/client': { createRoot } })", resolveDir: '.', loader: 'js' },
  bundle: true, format: 'iife', minify: true, target: 'es2020', outfile: 'src/runner/vendor/react.iife.js', legalComments: 'none', define: { 'process.env.NODE_ENV': '"development"' },
})
console.log('react bundled')
