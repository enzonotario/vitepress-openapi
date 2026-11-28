// Builds:
// 1. dist/standalone.css: inlines VitePress' default theme styles, applies VitePress'
//    postcssIsolateStyles to vp-doc.css so `.vp-raw` escapes `.vp-doc` styles, and wraps
//    `.vp-doc` / `.vp-code-group` in `@layer components` with an explicit layer order.
// 2. dist/standalone-style.css: wraps unlayered rules from dist/vitepress-openapi.css
//    in `@layer utilities` for standalone `v-openapi` consumers (e.g. Tailwind v4 / Nuxt UI)
//    without affecting VitePress theme consumers of dist/vitepress-openapi.css (which need
//    unlayered utilities to override VitePress' unlayered base.css resets).
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import postcss from 'postcss'
import { postcssIsolateStyles } from 'vitepress'

const require = createRequire(import.meta.url)
const RE_VITEPRESS_IMPORT = /^@import '(vitepress\/[^']+)';$/gm
const LAYER_ORDER = '@layer theme, base, components, utilities;'

const { version } = require('vitepress/package.json')
const isolateProcessor = postcss([
  postcssIsolateStyles({ includeFiles: [/vp-doc\.css$/] }),
])

// 1. Build dist/standalone.css
const source = readFileSync('src/standalone.css', 'utf8')
const matches = [...source.matchAll(RE_VITEPRESS_IMPORT)]

let css = source
for (const match of matches) {
  const [full, specifier] = match
  const raw = readFileSync(require.resolve(specifier), 'utf8').trim()
  const header = `/* ${specifier} (VitePress ${version}, MIT) */\n`

  if (specifier.endsWith('/vp-doc.css')) {
    const isolated = (await isolateProcessor.process(raw, { from: specifier })).css
    css = css.replace(full, `${header}@layer components {\n${isolated}\n}\n`)
  }
  else if (specifier.endsWith('/vp-code-group.css')) {
    css = css.replace(full, `${header}@layer components {\n${raw}\n}\n`)
  }
  else {
    css = css.replace(full, `${header}${raw}\n`)
  }
}

if (css.includes('@import \'vitepress/')) {
  throw new Error('standalone.css: some VitePress imports were not inlined.')
}

writeFileSync('dist/standalone.css', `${LAYER_ORDER}\n\n${css}`)

// 2. Build dist/standalone-style.css (layered utilities for v-openapi)
const styleRoot = postcss.parse(readFileSync('dist/vitepress-openapi.css', 'utf8'))
const layeredRoot = postcss.root()
layeredRoot.append(postcss.parse(LAYER_ORDER))

const utilitiesLayer = postcss.atRule({ name: 'layer', params: 'utilities' })

for (const node of styleRoot.nodes) {
  const keepTopLevel = node.type === 'comment'
    || (node.type === 'atrule' && ['layer', 'property', 'keyframes', 'charset', 'import'].includes(node.name))

  if (keepTopLevel) {
    layeredRoot.append(node.clone())
  }
  else {
    utilitiesLayer.append(node.clone())
  }
}

if (utilitiesLayer.nodes.length > 0) {
  layeredRoot.append(utilitiesLayer)
}

writeFileSync('dist/standalone-style.css', layeredRoot.toString())
