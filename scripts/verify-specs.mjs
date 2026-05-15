/**
 * Verify spec ↔ component integrity.
 *
 * Fails CI when:
 *   - a spec is marked `status: implemented` but its component file is missing
 *   - a component file exists with no matching spec
 *   - a component file is missing the JSDoc `* Spec:` header
 *   - the spec's `implementation:` frontmatter field doesn't resolve
 *
 * Usage:  pnpm verify
 */

import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const specsDir = resolve(repoRoot, "specs");
const componentsDir = resolve(repoRoot, "src/components");

const SKIP_SPECS = new Set(["README.md", "_template.md"]);

const issues = [];
const ok = (msg) => console.log(`  ok    ${msg}`);
const fail = (msg) => { issues.push(msg); console.log(`  FAIL  ${msg}`); };

function parseFrontmatter(src) {
  if (!src.startsWith("---\n")) return {};
  const end = src.indexOf("\n---", 4);
  if (end === -1) return {};
  const yaml = src.slice(4, end);
  const out = {};
  for (const line of yaml.split("\n")) {
    const m = line.match(/^([\w-]+):\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

const specFiles = (await readdir(specsDir))
  .filter(f => f.endsWith(".md") && !SKIP_SPECS.has(f));

const componentFiles = (await readdir(componentsDir))
  .filter(f => f.endsWith(".tsx") && !/\.(stories|test|spec)\.tsx$/.test(f));

const specNames = new Set(specFiles.map(f => f.replace(/\.md$/, "")));
const componentNames = new Set(componentFiles.map(f => f.replace(/\.tsx$/, "")));

console.log(`\nspecs: ${specFiles.length}    components: ${componentFiles.length}\n`);

// 1. Every spec marked implemented has a matching component file
console.log("Spec → component:");
for (const spec of specFiles) {
  const name = spec.replace(/\.md$/, "");
  const fm = parseFrontmatter(await readFile(resolve(specsDir, spec), "utf8"));
  if (fm.status === "implemented" && !componentNames.has(name)) {
    fail(`spec ${spec} is status: implemented but src/components/${name}.tsx is missing`);
  } else if (fm.status === "implemented") {
    ok(`${spec} → ${name}.tsx`);
  }
  if (fm.implementation) {
    const target = resolve(specsDir, fm.implementation);
    try { await stat(target); }
    catch { fail(`spec ${spec} implementation: ${fm.implementation} does not resolve`); }
  } else if (fm.status === "implemented") {
    fail(`spec ${spec} is implemented but missing 'implementation:' frontmatter field`);
  }
}

// 2. Every component has a matching spec
console.log("\nComponent → spec:");
for (const file of componentFiles) {
  const name = file.replace(/\.tsx$/, "");
  if (!specNames.has(name)) {
    fail(`src/components/${file} has no matching specs/${name}.md`);
  } else {
    ok(`${file} → specs/${name}.md`);
  }
}

// 3. Every component starts with the JSDoc spec header
console.log("\nComponent JSDoc header:");
for (const file of componentFiles) {
  const src = await readFile(resolve(componentsDir, file), "utf8");
  const head = src.slice(0, 400);
  if (!/^\s*\*\s*Spec:\s*\.\.\/\.\.\/specs\//m.test(head)) {
    fail(`src/components/${file} missing '* Spec: ../../specs/<name>.md' JSDoc header`);
  } else {
    ok(`${file}`);
  }
}

console.log();
if (issues.length) {
  console.error(`✗ ${issues.length} issue(s):`);
  for (const i of issues) console.error(`  - ${i}`);
  process.exit(1);
}
console.log(`✓ all checks passed`);
