// Build script: bundles src/ into the single userscript file that users
// install (nuke-family-helper.user.js at the repo root). The userscript
// metadata header is generated from src/header.txt with the version taken
// from package.json, so the version only ever needs to be bumped in one place.
//
// Usage:
//   npm run build              production builds -> nuke-family-helper.user.js and fhq-assistant.user.js
//   npm run build:fhq-dev -- --site=https://host   FHQ Assistant dev build for another site -> fhq-assistant.dev.user.js
//   npm run watch              the same, rebuilt on change
//   npm run build:dev          dev build (logging, nuke.family) -> nuke-family-helper.dev.user.js
//   npm run watch:debug        the same, rebuilt on change
//   npm run watch:debug-site   dev build against the local nuke.test, rebuilt on change
//
// Debug builds never touch nuke-family-helper.user.js, the file users install
// and the update checker downloads; CI verifies it matches a fresh production
// build. The dev file is gitignored.
import * as esbuild from "esbuild";
import { readFileSync } from "node:fs";
import { EDITIONS, makeBuildOptions, writeEdition } from "./build-options.mjs";

const watch = process.argv.includes("--watch");
const debug = process.argv.includes("--debug");
// Implies --debug: logging, and the local nuke.test site instead of nuke.family.
const debugSite = process.argv.includes("--debug-site");

const site = process.argv.find((arg) => arg.startsWith("--site="))?.slice("--site=".length) || null;
// Which edition to build; a production build with none named builds them all.
const named = process.argv.find((arg) => arg.startsWith("--edition="))?.slice("--edition=".length);
const editions = named ? [named] : debug || debugSite || watch ? ["nuke"] : EDITIONS;

const pkg = JSON.parse(readFileSync("package.json", "utf8"));

for (const edition of editions) {
  if (!EDITIONS.includes(edition)) throw new Error(`No edition "${edition}" (${EDITIONS.join(", ")})`);
  const options = makeBuildOptions({ edition, debug, debugSite, site: edition === "fhq" ? site : null });
  if (watch) {
    const ctx = await esbuild.context(options);
    await ctx.watch();
    console.log(`Watching for changes (${edition}, debug=${debug || debugSite}, site=${debugSite ? "nuke.test" : site || "live"})... output: ${options.outfile}`);
  } else {
    await writeEdition(options);
    console.log(`Built ${options.outfile} v${pkg.version} (${edition}, debug=${debug || debugSite}, site=${debugSite ? "nuke.test" : site || "live"})`);
  }
}
