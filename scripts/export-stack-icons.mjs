// Writes the tech-stack-icons used by the Skills section to /public/icons/stack,
// one file per variant, so the page loads small cached SVGs instead of the
// 9 MB icon bundle. Run after adding an `icon` to skills-data.ts:
//   pnpm icons:stack
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const icons = require("tech-stack-icons/icons.json");

const data = readFileSync(join(root, "src/components/skills/skills-data.ts"), "utf8");
const names = [...new Set([...data.matchAll(/icon: "([^"]+)"/g)].map((m) => m[1]))];

const out = join(root, "public/icons/stack");
mkdirSync(out, { recursive: true });

const missing = [];
for (const name of names) {
  const svg = icons[name]?.svg;
  if (!svg) {
    missing.push(name);
    continue;
  }
  for (const variant of ["light", "dark"])
    writeFileSync(join(out, `${name}-${variant}.svg`), svg[variant]);
}

console.log(`Exported ${names.length - missing.length} icons to public/icons/stack`);
if (missing.length) {
  console.error(`Unknown icon names: ${missing.join(", ")}`);
  process.exit(1);
}
