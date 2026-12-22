"use strict";
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path");
const root = path.join(__dirname, "..");
const { files, version, current } = require("../scripts/stamp.js");
test("sw.js has the current version (if not: node scripts/stamp.js)", () => assert.equal(current, version));
test("every local file used by the pages is available offline", () => {
  for (const page of ["index.html", "evidence.html"]) {
    const used = [...fs.readFileSync(path.join(root, page), "utf8").matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
    for (const u of used) { assert.ok(files.includes(u), page + " uses " + u); }
  }
  const m = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  for (const i of m.icons) { assert.ok(files.includes(i.src), i.src); }
});
test("the preview image for shared links exists and has the stated size", () => {
  const png = fs.readFileSync(path.join(root, "share.png"));
  for (const page of ["index.html", "evidence.html"]) {
    const html = fs.readFileSync(path.join(root, page), "utf8"), get = (k) => html.match(new RegExp(`property="og:image${k}" content="([^"]+)"`))[1];
    assert.equal(path.basename(get("")), "share.png");
    assert.equal(png.readUInt32BE(16), Number(get(":width")));
    assert.equal(png.readUInt32BE(20), Number(get(":height")));
  }
});
