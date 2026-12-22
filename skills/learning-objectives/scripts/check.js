#!/usr/bin/env node
/* Usage: node check.js objective.json     (or "-" to read from standard input)
   Prints the findings, then the finished objective as Markdown. Exit code 1 if something needs fixing. */
"use strict";
const fs = require("fs");
const path = require("path");
const R = require(path.join(__dirname, "..", "assets", "rules.js"));
const E = require(path.join(__dirname, "..", "assets", "engine.js"));

const file = process.argv[2];
if (!file) { console.error("Usage: node check.js objective.json"); process.exit(2); }
let raw;
try { raw = JSON.parse(fs.readFileSync(file === "-" ? 0 : file, "utf8")); }
catch (e) { console.error("Could not read the objective: " + e.message); process.exit(2); }
const list = raw && Array.isArray(raw.objectives) ? raw.objectives : [raw];
let broken = false;
list.forEach((item) => {
  const o = E.normalise(item);
  const found = E.check(o, R);
  broken = broken || found.some((f) => f.level === "fix");
  console.log("FINDINGS");
  console.log(found.length ? found.map((f) => `- [${f.level}] ${o.more.length ? "objective " + (f.goal + 1) + ", " : ""}${f.field}: ${f.message}`).join("\n") : "- none");
  console.log("\n" + E.markdown(o, R));
});
process.exit(broken ? 1 : 0);
