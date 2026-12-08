---
aside: false
outline: false
---

# Custom Slots

The following slots are available on both [OAOperation](/components/oa-operation) and [OASpec](/components/oa-spec). They let you override the default operation layout with your own content. For component-specific props and events, see [OAOperation](/components/oa-operation) and [OASpec](/components/oa-spec).

## Available Slots and Props

Each slot receives scoped props you can use in your template. Below is the reference for every slot, its purpose, and its props.

### `header`

Custom header content above the operation.

| Prop | Type | Description |
|------|------|-------------|
| `operation` | `Object` | Parsed operation object from the OpenAPI spec |
| `method` | `String` | HTTP method (e.g. `get`, `post`) |
| `path` | `String` | Path pattern (e.g. `/users/{id}`) |
| `deprecated` | `Boolean` | Whether the operation is marked deprecated |

### `tags`

Custom tags display.

| Prop | Type | Description |
|------|------|-------------|
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |
| `tags` | `Array` | List of tag names for the operation |

### `path`

Custom path and method display (e.g. endpoint URL and method badge).

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |
| `hideBaseUrl` | `Boolean` | Whether to hide the base URL |
| `deprecated` | `Boolean` | Whether the operation is deprecated |
| `servers` | `Array` | Available server URLs |
| `baseUrl` | `String` | Currently selected base URL for the playground |

### `description`

Replaces the default operation description. The default renderer uses `OAMarkdown`, which runs the [`operationLink`](/customizations/operation-links) plugin.

If you override this slot with raw Markdown in a VitePress page, that Markdown is **not** processed by `OAMarkdown`, so operation links like `[](/operations/getArtist)` will not get method badges. Either:

- keep the OpenAPI `description` and use [`after-description`](#after-description) for extras, or
- render the description yourself with `OAMarkdown` (globally registered by `theme.enhanceApp`):

```vue
<OAOperation operationId="getArtist">
  <template #description="{ operation }">
    <OAMarkdown
      v-if="operation.description"
      :content="operation.description"
    />
    <!-- your extras -->
  </template>
</OAOperation>
```

| Prop | Type | Description |
|------|------|-------------|
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |

### `after-description`

Appended **after** the description (default `OAMarkdown` or your `#description` slot). Use this when you want to keep operation links working and only add content below the OpenAPI description.

| Prop | Type | Description |
|------|------|-------------|
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |

```vue
<OAOperation operationId="getArtist">
  <template #after-description="{ operation }">
    <p>Source: {{ operation['x-data-source'] }}</p>
  </template>
</OAOperation>
```

### `security`

Custom security requirements display.

| Prop | Type | Description |
|------|------|-------------|
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |
| `securityUi` | `Array` | Security schemes available for the operation |
| `selectedSchemeId` | `String` | Currently selected security scheme ID |

### `parameters`

Custom parameters section (path, query, header, cookie).

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `parameters` | `Array` | Parsed parameters for the operation |

### `request-body`

Custom request body section.

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `requestBody` | `Object` | Parsed request body schema/content |

### `responses`

Custom responses section.

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `responses` | `Object` | Parsed responses (status codes and content) |

### `response-description`

Custom description of each response, rendered for every status code. Unlike `responses`, it keeps the rest of the responses section (status codes, content type, schema and examples).

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `responseCode` | `String` | Response status code (e.g. `200`, `404`) |
| `response` | `Object` | Parsed response object |
| `description` | `String` | Response description (markdown), if any |

```vue
<OAOperation operationId="getArtist">
  <template #response-description="{ responseCode, description }">
    <OAMarkdown
      v-if="description"
      :content="description"
      :class="responseCode.startsWith('2') ? 'text-lg' : ''"
    />
  </template>
</OAOperation>
```

::: tip
To change only the styles, you do not need a slot. Target these CSS classes instead: `.OAResponses` (responses section), `.OAResponse` (one response) and `.OAResponseDescription` (the response description).
:::

### `playground`

Custom playground / try-it section.

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `path` | `String` | Path pattern |
| `method` | `String` | HTTP method |
| `parameters` | `Array` | Operation parameters |
| `requestBody` | `Object` | Request body schema |
| `securityUi` | `Array` | Security schemes for the playground |
| `servers` | `Array` | Available server URLs |

### `code-samples`

Custom code samples section.

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |
| `codeSamples` | `Array` | Pre-generated code samples (language + code) |

### `branding`

Custom branding footer (e.g. vitepress-openapi credit).

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |

### `footer`

Custom footer content below the operation.

| Prop | Type | Description |
|------|------|-------------|
| `operationId` | `String` | Unique operation identifier |
| `operation` | `Object` | Parsed operation object |
| `method` | `String` | HTTP method |
| `path` | `String` | Path pattern |

## Using slot props

Use Vue's scoped slot syntax to access these props. The same pattern works for both `OAOperation` and `OASpec`:

```vue
<OAOperation operation-id="getUserById">
  <template #header="{ operation, method, path, deprecated }">
    <div class="my-header">
      <span class="method">{{ method.toUpperCase() }}</span>
      <span class="path">{{ path }}</span>
      <span v-if="deprecated" class="badge">Deprecated</span>
    </div>
  </template>
</OAOperation>
```

With `OASpec`, the same slot customizes every operation:

```vue
<OASpec>
  <template #header="{ operation, method, path }">
    <h3>{{ method }} {{ path }}</h3>
  </template>
</OASpec>
```

## Full example

In the following example, we demonstrate how to use all available slots in the `OAOperation` component. Each slot is populated with a `SlotDebugger` component that displays the slot properties for debugging purposes.

<ExampleBlock :code-section-title="null" :example-section-title="null">

<template #code>

```markdown
---
aside: false
outline: false
title: vitepress-openapi
---

<!--@include: ./parts/custom-slots-example.md-->
```

</template>

<template #example>

<!--@include: ./parts/custom-slots-example.md-->

</template>

</ExampleBlock>
