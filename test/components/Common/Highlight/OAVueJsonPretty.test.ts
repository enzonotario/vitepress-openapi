import { afterEach, describe, expect, it } from 'vitest'
import { createRenderer, createSSRApp, defineComponent, h, nextTick, ref, ssrContextKey } from 'vue'
import { renderToString } from 'vue/server-renderer'
import OAVueJsonPretty from '../../../../src/components/Common/Highlight/OAVueJsonPretty.vue'
import { setIsDarkSource, useTheme } from '../../../../src/composables/useTheme'

interface MockNode {
  tag?: string
  children: MockNode[]
  parent: MockNode | null
}

function createMockRenderer() {
  const createNode = (tag?: string): MockNode => ({ tag, children: [], parent: null })
  const remove = (el: MockNode) => {
    const siblings = el.parent?.children
    if (!siblings) {
      return
    }
    const idx = siblings.indexOf(el)
    if (idx >= 0) {
      siblings.splice(idx, 1)
    }
    el.parent = null
  }
  const { createApp } = createRenderer<MockNode, MockNode>({
    patchProp() {},
    insert(el, parent, anchor) {
      remove(el)
      el.parent = parent
      const idx = anchor ? parent.children.indexOf(anchor) : -1
      if (idx >= 0) {
        parent.children.splice(idx, 0, el)
      } else {
        parent.children.push(el)
      }
    },
    remove,
    createElement: tag => createNode(tag),
    createText: () => createNode('#text'),
    createComment: () => createNode('#comment'),
    setText() {},
    setElementText() {},
    parentNode: node => node.parent,
    nextSibling(node) {
      const siblings = node.parent?.children
      if (!siblings) {
        return null
      }
      const idx = siblings.indexOf(node)
      return idx >= 0 ? siblings[idx + 1] ?? null : null
    },
  })
  return { createApp, createRoot: () => createNode('root') }
}

describe('oAVueJsonPretty', () => {
  afterEach(() => {
    setIsDarkSource(ref(false))
    useTheme().reset()
  })

  it('renders light theme during SSR even when isDark is true to avoid hydration mismatch', async () => {
    setIsDarkSource(ref(true))
    expect(useTheme().isDark.value).toBe(true)

    const app = createSSRApp({
      render: () => h(OAVueJsonPretty, { code: { value: 'example' } }),
    })
    const html = await renderToString(app)

    expect(html).toContain('vjs-tree')
    expect(html).not.toMatch(/class="[^"]*\bdark\b/)
  })

  it('applies dark theme after client mount and reacts to isDark changes', async () => {
    const isDark = ref(true)
    setIsDarkSource(isDark)

    let renderSnapshot: (() => Promise<string>) | undefined
    let beforeMountPromise: Promise<string> | undefined

    const Harness = defineComponent({
      setup() {
        const setupResult = (OAVueJsonPretty as any).setup(
          { code: { value: 'example' } },
          { attrs: {}, slots: {}, emit: () => {}, expose: () => {} },
        )
        const Snapshot = typeof setupResult === 'function'
          ? { __ssrInlineRender: true, setup: () => setupResult }
          : {
              props: (OAVueJsonPretty as any).props,
              setup: () => setupResult,
              ssrRender: (OAVueJsonPretty as any).ssrRender,
            }
        renderSnapshot = () => renderToString(createSSRApp(Snapshot, { code: { value: 'example' } }))
        beforeMountPromise = renderSnapshot()
        return () => h('div')
      },
    })

    const { createApp, createRoot } = createMockRenderer()
    const root = createRoot()
    const app = createApp(Harness)
    app.provide(ssrContextKey, {})
    app.mount(root)

    // Pre-mount render matches SSR (light theme)
    const beforeMountHtml = await beforeMountPromise!
    expect(beforeMountHtml).toContain('vjs-tree')
    expect(beforeMountHtml).not.toMatch(/class="[^"]*\bdark\b/)

    // Post-mount render applies dark theme once onMounted runs
    await nextTick()
    const afterMountHtml = await renderSnapshot!()
    expect(afterMountHtml).toContain('vjs-tree')
    expect(afterMountHtml).toMatch(/class="[^"]*\bdark\b/)

    // Reactive toggle back to light theme
    isDark.value = false
    await nextTick()
    const afterToggleHtml = await renderSnapshot!()
    expect(afterToggleHtml).toContain('vjs-tree')
    expect(afterToggleHtml).not.toMatch(/class="[^"]*\bdark\b/)

    app.unmount()
  })
})
