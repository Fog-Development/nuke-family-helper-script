import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, describe, it } from "node:test";
import { buildEdition, editionCss, makeBuildOptions } from "../../build-options.mjs";

// The public edition (FHQ Assistant) holds what is open to customers and nothing
// else of Nuke's: no module, no address, no word. A module that should be in it
// is imported by src/editions/fhq/index.js and added here.
const PUBLIC_MODULES = [
  /^src\/(main\.js|styles\.css)$/,
  /^src\/core\//,
  /^src\/editions\/fhq\//,
  /^src\/features\/(connect|debug-info|faction-buttons)\.js$/,
  /^src\/features\/(batch-pay|chain-watch|faction-bank|kick-risk|mail-templates|oc-fines|oc-hint|oc-items|organized-crimes|profile-panel|ranked-war|recruiting-box|retals|stocks|tours)\//,
];
// Words of what stays Nuke's. (Hidden modules' names would show up here too.)
const NEVER = [/nuke/i, /nuclear/i, /shit-?list/i, /contract/i, /reputation/i, /candidate-score/i];

const css = readFileSync("src/styles.css", "utf8").replace(/\r\n/g, "\n");
const classesIn = (text) => new Set(text.match(/nfh-[a-z0-9_-]+/g) || []);

let nuke, fhq;
before(async () => {
  nuke = await buildEdition(makeBuildOptions());
  fhq = await buildEdition(makeBuildOptions({ edition: "fhq" }));
});

describe("the public edition", () => {
  it("has only modules it names", () => {
    const extra = fhq.inputs.filter((input) => !PUBLIC_MODULES.some((pattern) => pattern.test(input)));
    assert.deepEqual(extra, []);
  });

  it("says nothing of Nuke's", () => {
    for (const word of NEVER) {
      const line = fhq.text.split("\n").find((l) => word.test(l.replace(/nfh-/g, "")));
      assert.equal(line, undefined, `${word}: ${line?.slice(0, 160)}`);
    }
  });

  it("talks to its own site and updates from there", () => {
    assert.match(fhq.text, /^\/\/ @name\s+FHQ Assistant$/m);
    assert.match(fhq.text, /^\/\/ @connect\s+fhqapp\.com$/m);
    assert.match(fhq.text, /^\/\/ @updateURL\s+https:\/\/fhqapp\.com\/script\/fhq-assistant\.user\.js$/m);
    assert.doesNotMatch(fhq.text, /\{\{/);
  });

  it("keeps the styles of every class it uses", () => {
    const kept = classesIn(editionCss(css, "fhq"));
    const all = classesIn(css);
    const script = fhq.text.replace(/var styles_default = [\s\S]*?;\n/, "");
    const lost = [...classesIn(script)].filter((name) => all.has(name) && !kept.has(name));
    assert.deepEqual(lost, []);
  });

  it("touches localStorage only through its own corner", () => {
    const bare = fhq.text.split("\n").filter((line) => /(^|[^.\w$])localStorage\b/.test(line.replace(/\(window2?, [^)]*localStorage\) =>/, "")));
    assert.ok(bare.every((line) => /"|=>|\/\//.test(line) || /localStorage2?\./.test(line)), bare.join("\n"));
    assert.match(fhq.text, /__editionStorage/);
  });

  it("is still readable, without the comments", () => {
    assert.ok(fhq.text.split("\n").length > 3000);
    assert.doesNotMatch(fhq.text.split("==/UserScript==")[1], /^\s*\/\/ /m);
  });

  it("can be pointed at another site by a dev build that doesn't update itself", async () => {
    const options = makeBuildOptions({ edition: "fhq", site: "https://beta.example.com/somewhere" });
    assert.equal(options.outfile, "fhq-assistant.dev.user.js");
    const { text } = await buildEdition(options);
    assert.match(text, /@name\s+FHQ Assistant \(dev, beta\.example\.com\)/);
    assert.match(text, /@connect\s+beta\.example\.com/);
    assert.match(text, /https:\/\/beta\.example\.com/);
    assert.doesNotMatch(text, /fhqapp\.com|@updateURL|@downloadURL/);
  });
});

describe("the Nuke edition", () => {
  it("has every module and nothing of the public edition's", () => {
    assert.equal(nuke.inputs.filter((input) => input.startsWith("src/editions/fhq/")).length, 0);
    for (const module of ["shitlist/profile", "contracts", "hospital", "chain-watch/index", "retals/index", "ranked-war/index", "mail-templates/index", "stocks/index", "recruiting-scores/bulk", "token-capture"]) {
      assert.ok(nuke.inputs.includes(`src/features/${module}.js`), module);
    }
    const listed = nuke.text.match(/var features = \[([\s\S]*?)\];/)[1].split(",").map((name) => name.trim()).filter(Boolean);
    assert.equal(listed.length, 21, `A module is bundled but not run, or a new one needs counting here: ${listed}`);
    assert.doesNotMatch(nuke.text, /fhqapp|FHQ Assistant|__editionStorage/);
  });

  it("keeps its header, address and whole stylesheet", () => {
    assert.match(nuke.text, /^\/\/ @name\s+Nuke Assistant$/m);
    assert.match(nuke.text, /@connect\s+nuke\.family/);
    assert.match(nuke.text, /\.nfh-hospital-contract/);
    assert.equal(editionCss(css, "nuke"), css);
  });
});

describe("the files users install", () => {
  it("are what a production build makes", () => {
    const committed = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    assert.ok(committed("nuke-family-helper.user.js") === nuke.text, "nuke-family-helper.user.js: run npm run build");
    assert.ok(committed("fhq-assistant.user.js") === fhq.text, "fhq-assistant.user.js: run npm run build");
  });
});
