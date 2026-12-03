import { beforeEach, describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import OAResponse from '../../../src/components/Response/OAResponse.vue'
import { useTheme } from '../../../src/composables/useTheme'

const sampleResponse = {
  description: 'OK',
  content: {
    'application/json': {
      schema: { type: 'string' },
    },
  },
}

async function renderPair() {
  const app = createSSRApp({
    render: () => h('div', [
      h(OAResponse, { operationId: 'getItems', response: sampleResponse, responseCode: '200' }),
      h(OAResponse, { operationId: 'getItems', response: sampleResponse, responseCode: '201' }),
    ]),
  })
  return renderToString(app)
}

describe('oAResponse', () => {
  beforeEach(() => {
    useTheme().reset()
  })

  it('generates deterministic, unique content-type label IDs across SSR renders', async () => {
    const firstHtml = await renderPair()
    const secondHtml = await renderPair()

    const firstForIds = Array.from(firstHtml.matchAll(/for="(content-type-[^"]+)"/g), m => m[1])
    const secondForIds = Array.from(secondHtml.matchAll(/for="(content-type-[^"]+)"/g), m => m[1])

    expect(firstForIds).toHaveLength(2)
    expect(new Set(firstForIds).size).toBe(2)
    expect(secondForIds).toEqual(firstForIds)
  })
})
