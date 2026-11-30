// Shared esbuild options, used by build.mjs (the real build) and by the test
// harness (test/harness), so tests always run against the same bundling
// configuration that ships to users.
import { build, transform } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// A Windows checkout (git's autocrlf) has CRLF line endings; CI and the
// committed file have LF. Text that goes into the bundle as it is (the CSS and
// the header) is read with LF so every machine builds the same bytes.
const readLf = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");

// One source, two editions. An edition is src/editions/<name>/: what it calls
// things (#brand), its modules (#edition), what it adds to shared modules
// (#extras) and its own settings (#settings). A module an edition's files never
// import is not in its file at all. package.json's "imports" gives unit tests
// the Nuke ones.
export const EDITIONS = ["nuke", "fhq"];

const editionModules = (edition) => ({
  name: "edition-modules",
  setup(build) {
    const files = { "#brand": "brand", "#edition": "index", "#extras": "extras", "#settings": "settings" };
    build.onResolve({ filter: /^#(brand|edition|extras|settings)$/ }, (args) => ({
      path: fileURLToPath(new URL(`src/editions/${edition}/${files[args.path]}.js`, import.meta.url)),
    }));
  },
});

// The stylesheet, less what is between @nuke-only and @end-nuke-only (and the
// comments) in any other edition.
export function editionCss(css, edition) {
  if (edition === "nuke") return css;
  return css
    .replace(/\/\* @nuke-only \*\/[\s\S]*?\/\* @end-nuke-only \*\/\n?/g, "")
    .replace(/\/\*[\s\S]*?\*\/\n?/g, "");
}

const cssAsLfText = (edition) => ({
  name: "css-as-lf-text",
  setup(build) {
    build.onLoad({ filter: /\.css$/ }, (args) => ({ contents: editionCss(readLf(args.path), edition), loader: "text" }));
  },
});

// The file users install. Only a production build is ever written here.
export const RELEASE_FILE = "nuke-family-helper.user.js";
// Debug builds go to their own file (gitignored), named "Nuke Assistant (dev)"
// so it can be installed beside the real one and pasted into a userscript
// manager that cannot load files from disk (Firefox).
export const DEV_FILE = "nuke-family-helper.dev.user.js";

export const FHQ_RELEASE_FILE = "fhq-assistant.user.js";
export const FHQ_DEV_FILE = "fhq-assistant.dev.user.js";

const OUTFILES = { nuke: [RELEASE_FILE, DEV_FILE], fhq: [FHQ_RELEASE_FILE, FHQ_DEV_FILE] };

// `site` points a dev build of the public edition at another address (a beta
// or local site): it never changes the release file.
export function makeBuildOptions({
  edition = "nuke",
  debug = false,
  debugSite = false,
  site = null,
  outfile = OUTFILES[edition][debug || debugSite || site ? 1 : 0],
} = {}) {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  const dev = debug || debugSite || Boolean(site);
  const url = site ? new URL(site).origin : "https://fhqapp.com";
  let header = readLf(edition === "fhq" ? "src/header-fhq.txt" : "src/header.txt")
    .replace(/\{\{VERSION\}\}/g, pkg.version)
    .replace(/\{\{SITE\}\}/g, url)
    .replace(/\{\{HOST\}\}/g, new URL(url).hostname);
  if (dev) {
    const where = debugSite ? ", nuke.test" : site ? `, ${new URL(url).host}` : "";
    header = header.replace(/^(\/\/ @name\s+)(.+)$/m, `$1$2 (dev${where})`);
    // A dev build is pasted in by hand; it must not update itself to the release.
    header = header.replace(/^\/\/ @(updateURL|downloadURL).*\n/gm, "");
  }

  /** @type {import("esbuild").BuildOptions} */
  return {
    entryPoints: ["src/main.js"],
    bundle: true,
    format: "iife",
    target: "es2020",
    outfile,
    banner: { js: header },
    plugins: [editionModules(edition), cssAsLfText(edition)],
    define: {
      __DEBUG__: JSON.stringify(dev),
      __DEBUG_SITE__: JSON.stringify(debugSite),
      __SITE__: JSON.stringify(edition === "fhq" ? url : ""),
      __VERSION__: JSON.stringify(pkg.version),
      // The public edition's own corner of localStorage (src/editions/fhq/storage.js).
      ...(edition === "fhq" ? { localStorage: "__editionStorage" } : {}),
    },
    inject: edition === "fhq" ? ["src/editions/fhq/storage.js"] : [],
    // Keep the output readable: it gets committed and reviewed in PRs, and
    // some users will read it before installing.
    minify: false,
    legalComments: "none",
  };
}

// Builds an edition in memory: { text, inputs }. The public one is printed again
// without its comments, which talk about code it doesn't have; it stays readable.
export async function buildEdition(options) {
  const result = await build({ ...options, outfile: undefined, write: false, metafile: true });
  let text = result.outputFiles[0].text;
  if (options.banner.js.includes("FHQ Assistant")) {
    const header = options.banner.js;
    const bare = await transform(text.slice(header.length), { minifyWhitespace: true, legalComments: "none", target: options.target, charset: "utf8" });
    const printed = await transform(bare.code, { legalComments: "none", target: options.target, charset: "utf8" });
    text = `${header.trimEnd()}\n${printed.code}`;
  }
  return { text, inputs: Object.keys(result.metafile.inputs) };
}

export async function writeEdition(options) {
  writeFileSync(options.outfile, (await buildEdition(options)).text);
}
