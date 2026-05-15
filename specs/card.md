---
name: Card
type: primitive
figma_node: <your-figma-file-key>:1234:5678
figma_url: https://www.figma.com/design/<your-figma-file-key>/?node-id=1234-5678
status: implemented
responsive: [mobile, tablet, desktop]
variants: []
client_component: false
related: []
implementation: ../src/components/card.tsx
visual_tolerance: 0.05
---

# Card

The demo primitive shipped with this boilerplate. Renders title + body, with optional icon and link, to prove the spec → component → story → verify loop end-to-end on a fresh clone.

**Delete this spec + component once you've added your first real component.** It's a starter, not a permanent fixture.

## Screenshots

### Figma reference

Replace once you've wired your Figma file (run `pnpm figma:fetch card --desktop <node>`):

| Desktop (1440) | Tablet (768) | Mobile (375) |
|----------------|--------------|--------------|
| _(run figma:fetch)_ | _(run figma:fetch)_ | _(run figma:fetch)_ |

### Implementation

Run `pnpm capture card` with the dev server running:

| Desktop (1440) | Tablet (768) | Mobile (375) |
|----------------|--------------|--------------|
| _(run capture)_ | _(run capture)_ | _(run capture)_ |

## Props

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `title` | `string` | yes | — | Card heading rendered as `<h3>`. |
| `body` | `string` | yes | — | Description text below the heading. |
| `icon` | `ReactNode` | no | — | Optional icon shown above the title. |
| `href` | `string` | no | — | If set, renders as `<a>`; otherwise `<div>`. |
| `className` | `string` | no | — | Additional Tailwind classes appended (not replacing). |

## Features

- Polymorphic: `<a>` when `href` is set, otherwise a plain `<div>`.
- Hover state subtly changes border color (`border-brand-300`).
- Token-driven: uses `--color-brand-*`, `--color-text-*`, `--color-border-subtle` from `@theme`.
- Keyboard-only focus ring via `focus-visible:`.

## Test cases

### Functional
- [ ] Renders `<a href>` when `href` is provided
- [ ] Renders `<div>` when `href` is omitted
- [ ] `icon` slot renders when provided
- [ ] `className` is appended to base classes, not replacing them

### Accessibility
- [ ] Heading is semantic `<h3>` (not a styled div)
- [ ] Hover border has sufficient contrast against surface
- [ ] Focus ring visible only on keyboard tab

### Visual
- [ ] Border radius matches Figma token (`rounded-2xl`)
- [ ] Spacing uses Tailwind scale, not arbitrary values

## Notes

This component exists only to demonstrate the workflow. Once you've added your first real component via `pnpm new`, delete `specs/card.md`, `src/components/card.tsx`, and `src/components/card.stories.tsx`. The home page (`src/app/page.tsx`) imports Card, so update it too.
