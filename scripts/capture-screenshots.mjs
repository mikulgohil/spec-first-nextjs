/**
 * Capture dev-server screenshots for component specs.
 *
 * Usage:
 *   pnpm capture                 # all components
 *   pnpm capture banner header   # specific components
 *
 * Requires the dev server running on http://localhost:3000 (run `pnpm dev` first).
 * Requires Playwright. If not installed:
 *   pnpm add -D playwright
 *   pnpm exec playwright install chromium
 */

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const screenshotsDir = resolve(repoRoot, "specs/screenshots");

// Maps spec name → { y-scroll for each viewport, height of section to capture }
// Adjust scroll positions as the page evolves.
const components = {
  header:              { selector: "header",                                clip: { fullPage: false, scrollTop: 0 } },
  banner:              { selector: "section[aria-labelledby='banner-title']" },
  "featured-banner":   { selector: "section[aria-labelledby='featured-banner-title']" },
  "content-cards":     { selector: "section[aria-labelledby='values-title']" },
  "image-cards":       { selector: "section[aria-labelledby='board-title']" },
  "z-pattern":         { selector: "section >>> :text('Message from the CEO') >> xpath=ancestor::section" },
  "awards-row":        { selector: "section[aria-labelledby='awards-title']" },
  "category-showcase": { selector: "section[aria-labelledby='category-title']" },
  "icon-cards":        { selector: "section[aria-labelledby='reports-title']" },
  footer:              { selector: "footer" },
  // Primitives are captured from a dedicated demo route if one exists.
  // Otherwise we skip and let the user document them via the page's instances.
  button:              { skip: true, reason: "Captured inline in section specs" },
  icon:                { skip: true, reason: "All 25 icons shown in icon.md inline" },
};

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet",  width: 768,  height: 1024 },
  { name: "mobile",  width: 375,  height: 812 },
];

const requested = process.argv.slice(2);
const targets = requested.length ? requested : Object.keys(components);

await mkdir(screenshotsDir, { recursive: true });

const browser = await chromium.launch();
let captured = 0;
let skipped = 0;

for (const name of targets) {
  const cfg = components[name];
  if (!cfg) { console.warn(`✗ unknown component: ${name}`); continue; }
  if (cfg.skip) { console.log(`- skip ${name} (${cfg.reason})`); skipped++; continue; }

  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    await page.goto("http://localhost:3000", { waitUntil: "networkidle" });

    const out = resolve(screenshotsDir, `${name}-dev-${vp.name}.png`);
    try {
      const el = await page.$(cfg.selector);
      if (!el) {
        throw new Error(`selector did not match: ${cfg.selector}`);
      }
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300); // let lazy images settle
      await el.screenshot({ path: out });
      console.log(`✓ ${name} → ${vp.name} (${out})`);
      captured++;
    } catch (err) {
      console.error(`✗ ${name} ${vp.name}: ${err.message}`);
      process.exitCode = 1;
    } finally {
      await ctx.close();
    }
  }
}

await browser.close();
console.log(`\nDone. Captured ${captured} screenshots, skipped ${skipped} components.`);
