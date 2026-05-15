# Component Specs

Source-of-truth specifications for every reusable component in this project. Each spec is the contract that gates code: **no component code is written until its spec is approved.**

## Why specs

- **Prevent drift**: Figma → spec → code, not Figma → code. The spec is the agreed-upon contract; Figma is just a reference image inside it.
- **Test coverage from day one**: every spec ends with a Functional / Responsive / Accessibility / Visual checklist that doubles as both manual QA and the eventual automated test plan.
- **Side-by-side honesty**: each spec embeds both the Figma reference and the actual rendered preview, so design-vs-shipped drift is visible at a glance.

## Workflow

```
NEW COMPONENT
  user shares Figma URL
  → agent fetches design context (Figma Dev Mode MCP, or `pnpm figma:fetch <name> --desktop <node>`)
  → agent runs `pnpm new <name>`  →  stub spec + .tsx + Ladle story
  → agent fills in the draft spec   (status: draft)
  → STOP — no code beyond the stub
  user reviews, edits, replies "approved"
  → agent flips status: approved
  → agent writes component + tests against the spec
  → agent captures dev screenshots: `pnpm capture <name>`
  → agent runs `pnpm visual-diff <name>` and resolves diffs to within tolerance
  → agent runs `pnpm verify` (gate)
  → agent flips status: implemented
```

```
EDITING AN EXISTING COMPONENT
  user requests change
  → agent updates spec first (status: revising)
  → user approves
  → agent updates code
  → agent re-captures dev screenshots
  → status returns to: implemented
```

**Approval signal**: user types "approved", "looks good", or "go ahead" in chat. Inline edits to the spec file count as a new draft and need re-confirmation.

## Spec lifecycle states

| Status | Meaning |
|---|---|
| `draft` | Just generated. Awaiting user review. |
| `approved` | User has approved. Code/test work can begin. |
| `implemented` | Component exists in `src/components/`, dev screenshots captured. |
| `revising` | Spec being changed; code may temporarily drift. Re-approve to land changes. |

## File layout

Stories live next to their components; specs and screenshots stay in a flat `specs/` collection so the contract surface is browseable at a glance.

```
src/
├── components/
│   ├── <component>.tsx                # implementation
│   ├── <component>.stories.tsx        # Storybook CSF 3 (co-located)
│   └── ...
└── fixtures/
    └── <component>.tsx                # realistic data shared by page.tsx + stories

specs/
├── README.md                          # this file
├── _template.md                       # canonical spec template
├── <component>.md                     # one spec per component
└── screenshots/
    ├── <component>-figma-desktop.png  # Figma reference at 1440
    ├── <component>-figma-tablet.png   # Figma reference at 768 (if designed)
    ├── <component>-figma-mobile.png   # Figma reference at 375 (if designed)
    ├── <component>-dev-desktop.png    # As-shipped at 1440
    ├── <component>-dev-tablet.png     # As-shipped at 768
    └── <component>-dev-mobile.png     # As-shipped at 375
```

**Why specs aren't co-located**: the spec is the contract dimension, not an implementation artifact. Keeping `specs/` flat means `ls specs/` answers "what components do we have contracts for?" in one glance. Burying specs under each component folder defeats that.

**Why fixtures exist**: components like `ContentCards`, `ImageCards`, `CategoryShowcase` need realistic data to demo. Inlining that data twice (page.tsx + stories) is brittle — fixtures are the single source of truth, imported by both.

## Command surface

| Command | What it does |
|---|---|
| `pnpm new <name>` | Scaffolds `specs/<name>.md`, `src/components/<name>.tsx`, and `src/stories/<name>.stories.tsx`. Refuses to overwrite. |
| `pnpm verify` | Checks every spec ↔ component pair: missing files, missing JSDoc header, broken `implementation:` field. Run in CI. |
| `pnpm capture [names...]` | Playwright-captures the live dev app at 375/768/1440 → `specs/screenshots/<name>-dev-<vp>.png`. **Fails loud** when its selector doesn't match — no silent full-page fallback. |
| `pnpm figma:fetch <name> --desktop <node> [--tablet …] [--mobile …]` | Pulls Figma reference PNGs into `specs/screenshots/<name>-figma-<vp>.png` via the Figma REST API. Needs `FIGMA_API_TOKEN` + `FIGMA_FILE_KEY` in `.env.local`. |
| `pnpm tokens:sync` | Reads Figma Variables → writes `src/app/tokens.generated.css` (Tailwind v4 `@theme` block) and `src/app/tokens.generated.ts`. Requires Figma Pro+ plan. |
| `pnpm visual-diff [names...]` | pixelmatch diff between Figma reference and dev screenshots, per viewport. Writes `<name>-diff-<vp>.png`. Fails CI if delta > each spec's `visual_tolerance` (default 0.05). |
| `pnpm storybook` | Starts Storybook 10 on port 61000 — component playground with a11y audit and Figma frame embed per story. Stories live at `src/**/*.stories.tsx`. |
| `pnpm storybook:build` | Static build of the playground (`storybook-static/`) for hosting or CI snapshots. |

Most commands assume the dev server is running on `localhost:3000` (for `pnpm capture`) or Figma env vars set (for `figma:fetch` and `tokens:sync`). Copy `.env.local.example` → `.env.local` and fill in.

### Figma Dev Mode MCP (optional, recommended)

Agents (Claude Code, Cursor) can read the Figma selection, variables, and Code Connect mappings directly via the Figma Dev Mode MCP server instead of paste-and-fetch. Setup is one-time per machine — see [Figma's MCP docs](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server). Once installed, the agent calls `mcp__figma__*` tools to seed `specs/<name>.md` frontmatter automatically, replacing the manual `pnpm figma:fetch` step for design intake.

### Storybook addons in this project

- **`@storybook/addon-a11y`** — runs axe-core on the rendered story and reports violations in the panel. Pairs with the **Accessibility** test cases in your spec; you should be able to satisfy that checklist by reading the addon's output instead of running a separate audit.
- **`@storybook/addon-designs`** — embeds the Figma frame next to the story via `parameters.design.url`. The `pnpm new` scaffolder leaves an empty `url:` placeholder you fill from the spec's `figma_url` after approval.
- **Storybook 10 includes** controls, viewport (mobile/tablet/desktop matching the capture script), docs, and interactions in core — no addon-essentials package needed.

## Conventions

- **File names**: kebab-case matching the component file (e.g., `banner.md` ↔ `src/components/banner.tsx`).
- **Screenshot names**: `<component>-<source>-<viewport>.png`. Source is `figma` or `dev`. Viewport is `desktop` (1440), `tablet` (768), or `mobile` (375).
- **One spec per file** — don't combine related components. Cross-link in the "Notes" section if needed.
- **YAML frontmatter required** — `name`, `status`, `figma_node`, `figma_url`, `implementation`, and `visual_tolerance` are read by tooling (`verify`, `visual-diff`).
- **Component file header required** — every `src/components/<name>.tsx` starts with a JSDoc block linking back to its spec and Figma node. See the "Implementation header" section in [_template.md](./_template.md). VS Code surfaces it on hover, and it makes the round-trip code ↔ spec ↔ design discoverable from any direction.

## Reading a spec

Start at the top:
1. **Frontmatter** tells you what the component is and its current status.
2. **Screenshots** show design intent (Figma) and current implementation side-by-side.
3. **Props/Fields** is the public API.
4. **Features** is the behavior contract.
5. **Test cases** is the QA pass list (and future test plan).
6. **Notes** captures design decisions and gotchas worth remembering.
