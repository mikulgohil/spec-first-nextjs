---
name: ComponentName
type: primitive | section
figma_node: <your-figma-file-key>:1234:5678
figma_url: https://www.figma.com/design/<your-figma-file-key>/?node-id=1234-5678
status: draft
responsive: [mobile, tablet, desktop]
variants: []
client_component: false
related: []
implementation: ../src/components/component-name.tsx
visual_tolerance: 0.05
---

# ComponentName

One-paragraph statement of what this component is and why it exists.

## Screenshots

### Figma reference

| Desktop (1440) | Tablet (768) | Mobile (375) |
|----------------|--------------|--------------|
| ![Figma desktop](./screenshots/component-figma-desktop.png) | _(not designed in Figma)_ | _(not designed in Figma)_ |

### Implementation

| Desktop (1440) | Tablet (768) | Mobile (375) |
|----------------|--------------|--------------|
| ![Dev desktop](./screenshots/component-dev-desktop.png) | ![Dev tablet](./screenshots/component-dev-tablet.png) | ![Dev mobile](./screenshots/component-dev-mobile.png) |

_To regenerate: `pnpm capture component`_

### Variants
_(primitives only — show each variant side-by-side)_

| primary | outline | ghost | subtle |
|---------|---------|-------|--------|
| ... | ... | ... | ... |

## Props / Fields

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `propName` | `string` | yes | — | What it does. |

## Features

- Behavior 1 — what happens and when.
- Behavior 2 — edge cases handled.
- Behavior 3 — dependencies on other components or design tokens.

## Test cases

### Functional
- [ ] Renders the title text passed via `title` prop
- [ ] Calls `onChange` when value changes

### Responsive
- [ ] At `<768px`, layout switches to single column
- [ ] At `>=1024px`, sidebar appears

### Accessibility
- [ ] Heading is semantic `<h2>` (not styled div)
- [ ] All interactive elements are keyboard reachable
- [ ] Focus ring is visible (`focus-visible:`)
- [ ] Decorative images have empty `alt=""`
- [ ] Active state is conveyed by more than color alone

### Visual
- [ ] Background color matches Figma token `--color-...`
- [ ] Typography uses `text-display-md` (48px) on desktop, `text-display-sm` (32px) on mobile
- [ ] Spacing matches Figma (gap-8 desktop, gap-6 mobile)

## Notes

- Design decisions, gotchas, future improvements.
- Links to related specs: see [other-component.md](./other-component.md).

## Implementation header

When the component is implemented, the top of `src/components/<name>.tsx` MUST start with this JSDoc block so editors surface the spec/Figma links on hover:

```ts
/**
 * Spec: ../../specs/<name>.md
 * Figma: <figma_url from frontmatter — or "multiple nodes — see spec frontmatter" if N/A>
 */
```

Place it before the first `import`. If the file has a `"use client";` directive, put the directive first, then a blank line, then the JSDoc block.
