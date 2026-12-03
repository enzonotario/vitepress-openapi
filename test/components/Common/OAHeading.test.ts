import { beforeEach, describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import OAHeading from '../../../src/components/Common/OAHeading.vue'
import { useTheme } from '../../../src/composables/useTheme'

function renderHeading(text: string, props: Record<string, unknown> = {}) {
  return renderToString(createSSRApp({
    render: () => h(OAHeading, { level: 'h2', ...props }, () => text),
  }))
}

describe('oAHeading', () => {
  beforeEach(() => {
    useTheme().reset()
  })

  it('keeps slugified anchors for Latin headings', async () => {
    const html = await renderHeading('Request Body')
    expect(html).toContain('id="request-body"')
    expect(html).toContain('href="#request-body"')
  })

  it('preserves Unicode characters in anchors for non-Latin headings', async () => {
    const heading = '\u6D4B\u8BD5\u6807\u9898'
    const html = await renderHeading(heading)
    expect(html).toContain(`id="${heading}"`)
    expect(html).toContain(`href="#${heading}"`)
  })

  it('preserves Unicode characters when combined with a prefix', async () => {
    const heading = '\u6D4B\u8BD5'
    const html = await renderHeading(heading, { prefix: 'section' })
    expect(html).toContain(`id="section-${heading}"`)
    expect(html).toContain(`href="#section-${heading}"`)
  })

  it('slugifies mixed Latin and non-Latin headings with spaces', async () => {
    const html = await renderHeading('API \u6587\u6863')
    expect(html).toContain('id="api-\u6587\u6863"')
    expect(html).toContain('href="#api-\u6587\u6863"')
  })

  it('preserves diacritics in accented Latin headings when transliterate is disabled', async () => {
    const html = await renderHeading('Par\u00E1metros')
    expect(html).toContain('id="par\u00E1metros"')
    expect(html).toContain('href="#par\u00E1metros"')
  })
})
