/**
 * Scaffold a new component: spec + .tsx stub + Ladle story.
 *
 * Usage:  pnpm new <kebab-case-name>
 * Example: pnpm new pricing-table
 *
 * Refuses if any of the three target files already exists.
 */

import { readFile, writeFile, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

const [name] = process.argv.slice(2);
if (!name) { console.error("usage: pnpm new <kebab-case-name>"); process.exit(1); }
if (!/^[a-z][a-z0-9-]*$/.test(name)) {
  console.error(`name must be kebab-case ([a-z][a-z0-9-]*), got: ${name}`); process.exit(1);
}

const pascal = name.replace(/(^|-)([a-z])/g, (_, _d, c) => c.toUpperCase());

const specPath = resolve(repoRoot, `specs/${name}.md`);
const componentPath = resolve(repoRoot, `src/components/${name}.tsx`);
const storyPath = resolve(repoRoot, `src/components/${name}.stories.tsx`);

for (const p of [specPath, componentPath, storyPath]) {
  try { await access(p); console.error(`refusing to overwrite: ${p}`); process.exit(1); }
  catch { /* ok — does not exist */ }
}

const template = await readFile(resolve(repoRoot, "specs/_template.md"), "utf8");
const spec = template
  .replace(/^name: ComponentName$/m, `name: ${pascal}`)
  .replace(/^figma_node: .*$/m, "figma_node: TBD")
  .replace(/^figma_url: .*$/m, "figma_url: TBD")
  .replace(/^status: .*$/m, "status: draft")
  .replace(/^# ComponentName$/m, `# ${pascal}`)
  .replace(/component-figma/g, `${name}-figma`)
  .replace(/component-dev/g, `${name}-dev`)
  .replace(/pnpm capture component/g, `pnpm capture ${name}`)
  + `\nimplementation: ../src/components/${name}.tsx\n`;

const componentSource = `/**
 * Spec: ../../specs/${name}.md
 * Figma: TBD — fill in after spec is approved
 */

export interface ${pascal}Props {
  // TODO: define props after spec approval
}

export function ${pascal}({}: ${pascal}Props) {
  return <section>TODO: ${pascal}</section>;
}
`;

const storySource = `import type { Meta, StoryObj } from "@storybook/nextjs";
import { ${pascal} } from "@/components/${name}";

const meta: Meta<typeof ${pascal}> = {
  title: "${pascal}",
  component: ${pascal},
  parameters: {
    design: {
      type: "figma",
      // Paste figma_url from specs/${name}.md after spec approval
      url: "",
    },
  },
};

export default meta;

type Story = StoryObj<typeof ${pascal}>;

export const Default: Story = { args: {} };
`;

await writeFile(specPath, spec);
await writeFile(componentPath, componentSource);
await writeFile(storyPath, storySource);

console.log(`✓ ${name}`);
console.log(`  spec:      specs/${name}.md`);
console.log(`  component: src/components/${name}.tsx`);
console.log(`  story:     src/components/${name}.stories.tsx`);
console.log(`\nNext: fill in Figma URL + status, get approval, then implement.`);
