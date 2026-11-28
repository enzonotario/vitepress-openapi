// Builds dist/standalone.css: inlines the VitePress `@import`s of src/standalone.css,
// applies VitePress' postcssIsolateStyles to vp-doc.css so `.vp-raw` escapes `.vp-doc`
// styles, and wraps `.vp-doc` / `.vp-code-group` rules in `@layer components` so
// Tailwind v4 `@layer utilities` in v-openapi and host apps compose cleanly.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import postcss from 'postcss'
import { postcssIsolateStyles } from 'vitepress'

const require = createRequire(import.meta.url)
const RE_VITEPRESS_IMPORT = /^@import '(vitepress\/[^']+)';$/gm

const { version } = require('vitepress/package.json')
const isolateProcessor = postcss([
  postcssIsolateStyles({ includeFiles: [/vp-doc\.css$/] }),
])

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

writeFileSync('dist/standalone.css', `@layer theme, base, components, utilities;\n\n${css}`)
