# AGENTS.md — spec-first workflow

This project uses a **spec-first workflow** for components. Before reading anything else, read [specs/README.md](specs/README.md). The summary version:

## The contract

For every reusable component in `src/components/<name>.tsx`, there is a `specs/<name>.md` that is the **source of truth**. Code follows spec, not the other way around. The spec carries:

- frontmatter (`status`, `figma_node`, `figma_url`, `implementation`, `visual_tolerance`)
- side-by-side Figma reference + dev screenshots at 375 / 768 / 1440
- Props/Features/Test cases (functional, responsive, a11y, visual)

The component file must start with a JSDoc spec-link header:

```ts
/**
 * Spec: ../../specs/<name>.md
 * Figma: <figma_url>
 */
```

VS Code surfaces this on hover from any consumer — keeps code, spec, and design discoverable from any direction.

## What you (the agent) MUST do

### New component
1. If a Figma URL is given: pull design context. Prefer **Figma Dev Mode MCP** if configured; otherwise `pnpm figma:fetch <name> --desktop <node> [--tablet <node>] [--mobile <node>]`.
2. `pnpm new <name>` → scaffolds `specs/<name>.md`, `src/components/<name>.tsx`, `src/components/<name>.stories.tsx` (story co-located with component).
3. Fill in the draft spec: figma fields, props table, features, test cases.
4. **STOP**. Wait for the user to type "approved", "looks good", or "go ahead". Inline spec edits during review count as a new draft and need re-confirmation.
5. After approval: implement the component. In the generated story file, fill in `parameters.design.url` with the spec's `figma_url` and add named story exports for each variant (`Primary`, `Outline`, etc.) with realistic `args`.
6. Run `pnpm capture <name>` (dev server must be running), run `pnpm visual-diff <name>`, resolve diffs.
7. Open `pnpm storybook` and verify the a11y panel reports zero violations for the new stories.
8. `pnpm verify` must pass.
9. Flip frontmatter `status: implemented`.

### Editing an existing component
1. Flip `status: revising` in the spec, edit the spec first.
2. Wait for approval.
3. Update the code and story args. Re-run capture + visual-diff + verify. Re-check the a11y panel.
4. Flip `status: implemented`.

## What you (the agent) MUST NOT do

- **Don't write component code before spec approval.** The spec is the contract.
- **Don't skip `pnpm verify`** — it's the gate. CI runs it; you should too before claiming done.
- **Don't hardcode design tokens** in component files. Use Tailwind utilities driven by `@theme` (or `var(--token-name)` for runtime values). Run `pnpm tokens:sync` if Figma Variables changed.
- **Don't silently fall back when a script fails.** Capture and visual-diff fail loud on purpose — if you see a failure, investigate.
- **Don't combine two components in one spec.** Cross-link in Notes if related.
- **Don't add `@storybook/addon-essentials`, `@storybook/addon-interactions`, or `@storybook/test`** — those packages are stuck at 8.x and conflict with Storybook 10's peer ranges. Their features are in core.

## Useful commands

| Command | Use |
|---|---|
| `pnpm new <name>` | Scaffold spec + component + story |
| `pnpm verify` | Gate — run before claiming done |
| `pnpm capture [names...]` | Re-shoot dev screenshots |
| `pnpm figma:fetch <name> --desktop <node>` | Pull Figma reference PNGs |
| `pnpm tokens:sync` | Refresh Tailwind theme from Figma Variables |
| `pnpm visual-diff [names...]` | Pixel-diff Figma vs dev |
| `pnpm storybook` | Start Storybook 10 on port 61000 — a11y + Figma frame embed per story |
| `pnpm storybook:build` | Build static `storybook-static/` for hosting / CI |
