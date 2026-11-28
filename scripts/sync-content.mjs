#!/usr/bin/env node
/**
 * Pulls the docs from the VirtualGPU repo into docs/ and the profile list
 * into src/data/profiles.json.
 *
 *   node scripts/sync-content.mjs                  from main on GitHub
 *   node scripts/sync-content.mjs --local ../VirtualGPU
 *
 * Links to files that are not pages here go to GitHub instead.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as tar from "tar";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "VirtualGPU/VirtualGPU";
const BRANCH = "main";
const GITHUB = `https://github.com/${REPO}`;
const RAW = `https://raw.githubusercontent.com/${REPO}/${BRANCH}`;
const OUT_DOCS = path.join(ROOT, "docs");
const OUT_DATA = path.join(ROOT, "src", "data");

// Root files that become pages, and where they go in the sidebar.
const ROOT_PAGES = {
  "ROADMAP.md": { out: "roadmap.md", position: 6 },
  "CHANGELOG.md": { out: "changelog.md", position: 7 },
  "CONTRIBUTING.md": { out: "contributing.md", position: 8 },
};

const TOP_POSITIONS = { "intro.md": 1, "design.md": 2 };

const CATEGORIES = {
  components: { label: "Components", position: 3 },
  guides: { label: "Guides", position: 4 },
  results: { label: "Results", position: 5 },
  "results/analysis": { label: "Analysis", position: 99, collapsed: true },
};

function option(name) {
  const i = process.argv.indexOf(name);
  return i === -1 ? null : process.argv[i + 1];
}

async function download() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vgpu-docs-"));
  const res = await fetch(
    `https://codeload.github.com/${REPO}/tar.gz/refs/heads/${BRANCH}`,
    { headers: { "User-Agent": "virtualgpu-docs-sync" } },
  );
  if (!res.ok) throw new Error(`${res.status} downloading ${REPO}`);
  const file = path.join(dir, "source.tgz");
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  const src = path.join(dir, "src");
  fs.mkdirSync(src);
  await tar.x({ file, cwd: src, strip: 1 });
  return {
    src,
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
}

function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text.endsWith("\n") ? text : `${text}\n`);
}

function frontMatter(data) {
  const lines = ["---"];
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) lines.push(`${key}: ${JSON.stringify(value)}`);
  }
  lines.push("---", "");
  return lines.join("\n");
}

/** Splits "---\n...\n---" front matter off a markdown file. */
function parseMarkdown(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!match) return { data: {}, body: text };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!m) continue;
    data[m[1]] = m[2].trim().replace(/^"(.*)"$|^'(.*)'$/, "$1$2");
  }
  return { data, body: text.slice(match[0].length) };
}

function listMarkdown(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMarkdown(full, base));
    else if (entry.name.endsWith(".md")) out.push(path.relative(base, full));
  }
  return out.map((p) => p.split(path.sep).join("/"));
}

/** Repo path of every synced page mapped to its path under docs/. */
function pageMap(src) {
  const map = new Map();
  for (const rel of listMarkdown(path.join(src, "docs"))) {
    map.set(`docs/${rel}`, rel === "README.md" ? "intro.md" : rel);
  }
  for (const [file, { out }] of Object.entries(ROOT_PAGES)) {
    if (fs.existsSync(path.join(src, file))) map.set(file, out);
  }
  return map;
}

/** Turns one link target in a synced page into one that works on the site. */
function fixTarget(target, fromRepo, fromOut, pages, src, image) {
  if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) return target;
  const hashAt = target.indexOf("#");
  const file = hashAt === -1 ? target : target.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : target.slice(hashAt);
  const repoPath = path.posix.normalize(
    path.posix.join(path.posix.dirname(fromRepo), decodeURI(file)),
  );
  if (repoPath.startsWith("..")) return target;
  const clean = repoPath.replace(/\/$/, "");
  const page = pages.get(clean);
  if (page && !image) {
    const rel = path.posix.relative(path.posix.dirname(fromOut), page);
    return `${rel.startsWith(".") ? rel : `./${rel}`}${hash}`;
  }
  if (image) return `${RAW}/${encodeURI(clean)}`;
  const full = path.join(src, clean);
  const kind =
    fs.existsSync(full) && fs.statSync(full).isDirectory() ? "tree" : "blob";
  return `${GITHUB}/${kind}/${BRANCH}/${encodeURI(clean)}${hash}`;
}

/** Rewrites links outside fenced code blocks and inline code. */
function fixLinks(body, fromRepo, fromOut, pages, src) {
  const fix = (target, image) =>
    fixTarget(target, fromRepo, fromOut, pages, src, image);
  const text = (chunk) =>
    chunk
      .split(/(`[^`\n]*`)/)
      .map((part, i) =>
        i % 2 === 1
          ? part
          : part
              .replace(
                /(!?)\]\(<?([^)\s>]+)>?((?:\s+"[^"]*")?)\)/g,
                (_, bang, t, title) =>
                  `${bang}](${fix(t, bang === "!")}${title})`,
              )
              .replace(
                /^(\s*\[[^\]]+\]:\s*)(\S+)/gm,
                (_, head, t) => `${head}${fix(t, false)}`,
              )
              .replace(
                /\b(href|src)="([^"]+)"/g,
                (_, attr, t) => `${attr}="${fix(t, attr === "src")}"`,
              ),
      )
      .join("");
  return body
    .split(/(^```[\s\S]*?^```[ \t]*$)/m)
    .map((part, i) => (i % 2 === 1 ? part : text(part)))
    .join("");
}

function syncDocs(src) {
  const pages = pageMap(src);
  fs.rmSync(OUT_DOCS, { recursive: true, force: true });
  for (const [repoPath, outPath] of pages) {
    const { data, body } = parseMarkdown(
      fs.readFileSync(path.join(src, repoPath), "utf8"),
    );
    const rootPage = ROOT_PAGES[repoPath];
    const meta = {
      ...data,
      slug: outPath === "intro.md" ? "/intro" : undefined,
      sidebar_label: outPath === "intro.md" ? "Overview" : undefined,
      sidebar_position: rootPage?.position ?? TOP_POSITIONS[outPath],
      custom_edit_url: `${GITHUB}/edit/${BRANCH}/${repoPath}`,
    };
    write(
      path.join(OUT_DOCS, outPath),
      frontMatter(meta) + fixLinks(body, repoPath, outPath, pages, src).trim(),
    );
  }
  for (const [dir, category] of Object.entries(CATEGORIES)) {
    if (fs.existsSync(path.join(OUT_DOCS, dir)))
      write(
        path.join(OUT_DOCS, dir, "_category_.json"),
        JSON.stringify(category, null, 2),
      );
  }
  return pages.size;
}

/** Bundled profiles for the landing page. Revision copies like gb10-0.23.0 are left out. */
function syncProfiles(src) {
  const dir = path.join(src, "profiles");
  const list = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !/-\d+\.\d+\.\d+\.json$/.test(f))
    .map((f) => {
      const profile = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      return {
        name: f.replace(/\.json$/, ""),
        sku: profile.identity?.sku ?? f,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  write(path.join(OUT_DATA, "profiles.json"), JSON.stringify(list, null, 2));
  return list.length;
}

async function main() {
  const local = option("--local");
  const source = local
    ? { src: path.resolve(local), cleanup() {} }
    : await download();
  try {
    const pages = syncDocs(source.src);
    const profiles = syncProfiles(source.src);
    console.log(`done: ${pages} pages, ${profiles} profiles`);
  } finally {
    source.cleanup();
  }
}

await main();
