#!/usr/bin/env node
/* Copies only the files the website needs. Replaces an earlier copy.
   node scripts/copy-app.js path/to/website/static/tools/learning-objectives */
"use strict";
const fs = require("fs"), path = require("path");
const { files, version, current } = require("./stamp.js");
const root = path.join(__dirname, ".."), arg = process.argv[2];
function stop(m) { console.error(m); process.exit(1); }
if (!arg) { stop("Usage: node scripts/copy-app.js TARGET_FOLDER"); }
if (version !== current) { stop("sw.js is out of date. Run: node scripts/stamp.js"); }
const target = path.resolve(arg);
if (!(target + path.sep).includes(path.sep + "learning-objectives" + path.sep) || (root + path.sep).startsWith(target + path.sep) || (target + path.sep).startsWith(path.resolve(root) + path.sep)) { stop("The target must be a folder called learning-objectives, outside this project."); }
if (fs.existsSync(target)) {
  if (fs.readdirSync(target).length && !fs.existsSync(path.join(target, "manifest.webmanifest"))) { stop("The target holds something else. Nothing was changed."); }
  fs.rmSync(target, { recursive: true });
}
/* share.png is the preview image for shared links. The app itself does not need it offline. */
const all = [...files, "sw.js", "share.png", "LICENSE", "fonts/OFL.txt"];
for (const f of all) {
  fs.mkdirSync(path.dirname(path.join(target, f)), { recursive: true });
  fs.copyFileSync(path.join(root, f), path.join(target, f));
}
console.log(`Copied ${all.length} files, version ${version}.`);
