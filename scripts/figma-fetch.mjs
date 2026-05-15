/**
 * Fetch a Figma frame as PNGs into specs/screenshots/.
 *
 * Usage:
 *   pnpm figma:fetch <name> --desktop <node-id> [--tablet <node-id>] [--mobile <node-id>]
 *
 * Requires in .env.local (or process env):
 *   FIGMA_API_TOKEN=figd_xxx     # personal access token
 *   FIGMA_FILE_KEY=<your-figma-file-key>
 *
 * Node IDs use the colon form (e.g. 18043:22031). When you copy a "Selected
 * frame URL" from Figma, the URL's node-id query param uses a dash form
 * (18043-22031) — this script normalizes either form.
 */

import { writeFile, mkdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const screenshotsDir = resolve(repoRoot, "specs/screenshots");

// Read .env.local manually (Next.js loads it for the app, not for standalone scripts)
async function loadEnv() {
  try {
    const src = await readFile(resolve(repoRoot, ".env.local"), "utf8");
    for (const line of src.split("\n")) {
      const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch { /* no .env.local — fine */ }
}

await loadEnv();
const TOKEN = process.env.FIGMA_API_TOKEN;
const FILE_KEY = process.env.FIGMA_FILE_KEY;
if (!TOKEN || !FILE_KEY) {
  console.error("missing FIGMA_API_TOKEN or FIGMA_FILE_KEY (set them in .env.local)");
  process.exit(1);
}

const args = process.argv.slice(2);
const name = args.shift();
if (!name || name.startsWith("--")) {
  console.error("usage: pnpm figma:fetch <name> --desktop <node-id> [--tablet <node-id>] [--mobile <node-id>]");
  process.exit(1);
}

const viewports = {};
for (let i = 0; i < args.length; i += 2) {
  const flag = args[i]?.replace(/^--/, "");
  const node = args[i + 1];
  if (!["desktop", "tablet", "mobile"].includes(flag) || !node) {
    console.error(`bad arg: ${args[i]} ${args[i + 1] ?? ""}`);
    process.exit(1);
  }
  viewports[flag] = node.replace(/-/g, ":");
}
if (!Object.keys(viewports).length) { console.error("at least one viewport required"); process.exit(1); }

await mkdir(screenshotsDir, { recursive: true });

const ids = Object.values(viewports).join(",");
const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=png&scale=2`;
const res = await fetch(url, { headers: { "X-Figma-Token": TOKEN } });
if (!res.ok) { console.error(`figma api ${res.status}: ${await res.text()}`); process.exit(1); }
const data = await res.json();
if (data.err) { console.error(`figma api error: ${data.err}`); process.exit(1); }

for (const [vp, node] of Object.entries(viewports)) {
  const imgUrl = data.images[node];
  if (!imgUrl) { console.error(`no image returned for ${vp} (${node})`); continue; }
  const png = await fetch(imgUrl).then(r => r.arrayBuffer());
  const out = resolve(screenshotsDir, `${name}-figma-${vp}.png`);
  await writeFile(out, Buffer.from(png));
  console.log(`✓ ${vp} → ${out}`);
}

console.log(`\nFigma URL to paste in spec frontmatter:`);
console.log(`https://www.figma.com/design/${FILE_KEY}/?node-id=${Object.values(viewports)[0].replace(":", "-")}`);
