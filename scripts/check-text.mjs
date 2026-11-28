#!/usr/bin/env node
// No em or en dashes in tracked text. docs/ is synced from VirtualGPU, which runs its own check.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const SKIP = [
  /^docs\//,
  /^package-lock\.json$/,
  /^LICENSE$/,
  /\.(png|ico|svg)$/,
];
const DASHES = /[\u2013\u2014]/;

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], {
  encoding: "utf8",
})
  .split("\n")
  .filter((f) => f && !SKIP.some((re) => re.test(f)) && fs.existsSync(f));

let bad = 0;
for (const file of files) {
  fs.readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (DASHES.test(line)) {
        console.error(`${file}:${i + 1}: em or en dash`);
        bad++;
      }
    });
}
if (bad) process.exit(1);
console.log(`checked ${files.length} files`);
