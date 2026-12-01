#!/usr/bin/env node
// Generates src/games.generated.js — the static game registry the Worker imports.
//
// Cloudflare Workers are bundled by esbuild, which has no glob imports, so
// Vite's `import.meta.glob` cannot be used in src/index.js. Instead this script
// scans Game/ and writes explicit `import` statements, which esbuild can bundle.
//
// It runs automatically before `npm run dev` and `npm run deploy` (npm "pre"
// scripts) and through the `[build]` hook in wrangler.toml, so every
// `wrangler dev`/`wrangler deploy` regenerates the registry — including the
// Cloudflare Deploy Button path. `--check` verifies without writing and exits
// non-zero when the committed file is stale (use it in CI).

import { readdir, readFile, writeFile, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const check = process.argv.includes("--check");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const gameDir = join(root, "Game");
const outFile = join(root, "src", "games.generated.js");
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const exists = async (p) => {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
};

const warnings = [];
const games = [];

let entries;
try {
  entries = await readdir(gameDir, { withFileTypes: true });
} catch {
  entries = [];
}

const names = entries
  .filter((e) => e.isDirectory() && !e.name.startsWith("_"))
  .map((e) => e.name)
  .sort();

for (const name of names) {
  const reject = (why) => warnings.push(`${name}/ skipped — ${why}`);

  if (!KEBAB.test(name)) {
    reject("folder name must be lowercase kebab-case");
    continue;
  }
  if (!(await exists(join(gameDir, name, "index.js")))) {
    reject("missing index.js");
    continue;
  }

  let meta;
  try {
    meta = JSON.parse(await readFile(join(gameDir, name, "meta.json"), "utf8"));
  } catch {
    reject("missing or invalid meta.json");
    continue;
  }

  const missing = [];
  if (!meta.title || !meta.title.fa || !meta.title.en) missing.push("title.fa/title.en");
  if (!meta.description || !meta.description.fa || !meta.description.en)
    missing.push("description.fa/description.en");
  if (!meta.icon) missing.push("icon");
  if (missing.length) {
    reject(`meta.json is missing ${missing.join(", ")}`);
    continue;
  }

  games.push({ name, meta });
}

const out = [
  "// AUTO-GENERATED FILE — do not edit by hand.",
  "// Regenerate with `npm run games` (also runs automatically before `dev`/`deploy`).",
  "//",
  "// Game modules are imported statically because Wrangler bundles with esbuild,",
  "// which does not support Vite's `import.meta.glob`.",
  "",
  ...games.map((g, i) => `import game${i} from "../Game/${g.name}/index.js";`),
  "",
  "export const games = [",
  ...games.flatMap((g, i) => [
    "  {",
    `    name: ${JSON.stringify(g.name)},`,
    `    meta: ${JSON.stringify(g.meta, null, 2).replace(/\n/g, "\n    ")},`,
    `    module: game${i},`,
    "  },"
  ]),
  "];",
  ""
].join("\n");

let current = null;
try {
  current = await readFile(outFile, "utf8");
} catch {
  // first run
}

if (current !== out && check) {
  const registered = [...(current ?? "").matchAll(/^import game\d+ from "\.\.\/Game\/(.+)\/index\.js";$/gm)]
    .map((m) => m[1]);
  const missing = games.map((g) => g.name).filter((n) => !registered.includes(n));
  const gone = registered.filter((n) => !games.some((g) => g.name === n));

  console.error("games: src/games.generated.js is out of date — the deploy would ship the wrong game list.");
  if (missing.length) console.error(`games: not in the registry yet: ${missing.join(", ")}`);
  if (gone.length) console.error(`games: in the registry but no longer valid: ${gone.join(", ")}`);
  console.error("games: run `npm run games` and commit the result.");
  for (const w of warnings) console.error(`games: warning — ${w}`);
  process.exitCode = 1;
} else {
  if (current !== out) {
    await writeFile(outFile, out, "utf8");
    console.log(`games: wrote src/games.generated.js (${games.length} game${games.length === 1 ? "" : "s"})`);
  } else {
    console.log(`games: src/games.generated.js is up to date (${games.length} game${games.length === 1 ? "" : "s"})`);
  }
  for (const w of warnings) console.warn(`games: warning — ${w}`);
}
