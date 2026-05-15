/**
 * Pixel-diff Figma reference screenshots vs as-shipped dev screenshots.
 *
 * Usage:
 *   pnpm visual-diff                 # all components, all viewports
 *   pnpm visual-diff banner header   # specific components
 *
 * Per spec, reads `visual_tolerance` from frontmatter (default 0.05 = 5%).
 * Writes diff PNGs to specs/screenshots/<name>-diff-<viewport>.png.
 * Exits 1 if any pair exceeds tolerance.
 *
 * Comparison normalizes to the smaller of the two images' dimensions. Figma
 * exports and Playwright captures rarely line up pixel-perfect — use the
 * tolerance to filter cosmetic noise (anti-aliasing, font rendering).
 */

import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const specsDir = resolve(repoRoot, "specs");
const shotsDir = resolve(specsDir, "screenshots");

const VIEWPORTS = ["desktop", "tablet", "mobile"];

function parseFrontmatter(src) {
  if (!src.startsWith("---\n")) return {};
  const end = src.indexOf("\n---", 4);
  if (end === -1) return {};
  const out = {};
  for (const line of src.slice(4, end).split("\n")) {
    const m = line.match(/^([\w-]+):\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

async function exists(p) { try { await stat(p); return true; } catch { return false; } }

async function loadPng(p) { return PNG.sync.read(await readFile(p)); }

function resizeTo(png, w, h) {
  if (png.width === w && png.height === h) return png;
  const out = new PNG({ width: w, height: h });
  const sx = png.width / w, sy = png.height / h;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcX = Math.min(png.width - 1, Math.floor(x * sx));
      const srcY = Math.min(png.height - 1, Math.floor(y * sy));
      const si = (srcY * png.width + srcX) * 4;
      const di = (y * w + x) * 4;
      out.data[di] = png.data[si];
      out.data[di + 1] = png.data[si + 1];
      out.data[di + 2] = png.data[si + 2];
      out.data[di + 3] = png.data[si + 3];
    }
  }
  return out;
}

const requested = process.argv.slice(2);
const specFiles = (await readdir(specsDir))
  .filter(f => f.endsWith(".md") && f !== "README.md" && f !== "_template.md")
  .map(f => f.replace(/\.md$/, ""));
const targets = requested.length ? requested : specFiles;

const rows = [];
let failed = 0;

for (const name of targets) {
  const specPath = resolve(specsDir, `${name}.md`);
  if (!await exists(specPath)) { console.warn(`skip ${name} — no spec`); continue; }
  const fm = parseFrontmatter(await readFile(specPath, "utf8"));
  const tolerance = Number(fm.visual_tolerance ?? "0.05");

  for (const vp of VIEWPORTS) {
    const figma = resolve(shotsDir, `${name}-figma-${vp}.png`);
    const dev   = resolve(shotsDir, `${name}-dev-${vp}.png`);
    if (!await exists(figma) || !await exists(dev)) continue;

    const a = await loadPng(figma);
    const b = await loadPng(dev);
    const w = Math.min(a.width, b.width);
    const h = Math.min(a.height, b.height);
    const ar = resizeTo(a, w, h);
    const br = resizeTo(b, w, h);
    const diff = new PNG({ width: w, height: h });
    const mismatched = pixelmatch(ar.data, br.data, diff.data, w, h, { threshold: 0.1, alpha: 0.3 });
    const ratio = mismatched / (w * h);
    const pass = ratio <= tolerance;

    await writeFile(resolve(shotsDir, `${name}-diff-${vp}.png`), PNG.sync.write(diff));
    rows.push({ name, vp, ratio, tolerance, pass });
    if (!pass) failed++;
  }
}

console.log("\n  component             viewport    delta     tolerance   ");
console.log("  --------------------- ----------- --------- ----------- -");
for (const r of rows) {
  const mark = r.pass ? "✓" : "✗";
  console.log(`  ${r.name.padEnd(21)} ${r.vp.padEnd(11)} ${(r.ratio * 100).toFixed(2).padStart(6)}%  ${(r.tolerance * 100).toFixed(2).padStart(6)}%   ${mark}`);
}
console.log();

if (failed) { console.error(`✗ ${failed} pair(s) exceeded tolerance`); process.exit(1); }
console.log(`✓ all within tolerance`);
