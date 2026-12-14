// Checks every item in catalog/ before it can be merged. The content schema (src/content.config.ts)
// checks the metadata fields when the site builds; this script checks the folder itself:
// file names, file types, sizes, unlisted files, and risky or private content.
//   node scripts/validate-catalog.mjs
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const ROOT = "catalog";
const ALLOWED = new Set([
  ".ps1",
  ".psm1",
  ".kql",
  ".json",
  ".yaml",
  ".yml",
  ".md",
  ".bicep",
  ".csv",
  ".txt",
]);
const MAX_BYTES = 256 * 1024;
const REQUIRED = [
  "title",
  "description",
  "type",
  "products",
  "contains",
  "author",
  "version",
  "updated",
  "files",
];

// Things that must never be published. Each has a reason shown to whoever adds the file.
const PRIVATE = [
  [/[a-z0-9-]+\.onmicrosoft\.com/i, "a tenant domain (*.onmicrosoft.com)"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "a private key"],
  [
    /\b(client_?secret|password|pwd)\s*[:=]\s*["'][^"'$]{6,}["']/i,
    "what looks like a hard-coded secret",
  ],
  [/\b(sig|sv)=[^&\s]{10,}&/i, "what looks like a SAS token"],
  [/\bey[A-Za-z0-9_-]{20,}\.ey[A-Za-z0-9_-]{20,}\./, "what looks like an access token (JWT)"],
  [
    /\b(tenantId|tenant_id|TenantId)\s*[:=]\s*["']?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
    "a tenant ID",
  ],
];
// Scripts must not fetch and run other code: readers can't review what they can't see.
const RISKY = [
  [/\b(Invoke-Expression|iex)\b/i, "Invoke-Expression runs text as code"],
  [
    /\.DownloadString\s*\(|\bInvoke-WebRequest\b[^\n|]*\|\s*(iex|Invoke-Expression)/i,
    "downloads and runs code",
  ],
  [/-(EncodedCommand|enc|e)\s+[A-Za-z0-9+/=]{20,}/, "an encoded command hides what runs"],
  [/FromBase64String/i, "decodes hidden content"],
  [/\bStart-BitsTransfer\b|\bcurl\b.*\|\s*(sh|bash)/i, "downloads and runs code"],
];

const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const items = existsSync(ROOT)
  ? readdirSync(ROOT).filter((n) => statSync(join(ROOT, n)).isDirectory())
  : [];

for (const id of items) {
  const dir = join(ROOT, id);
  if (/ 2$/.test(id)) continue; // iCloud conflict copies are git-ignored
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail(dir, "folder name must be lowercase-with-dashes");

  const metaPath = join(dir, "metadata.json");
  if (!existsSync(metaPath)) {
    fail(dir, "missing metadata.json");
    continue;
  }
  let meta;
  try {
    meta = JSON.parse(readFileSync(metaPath, "utf8"));
  } catch (err) {
    fail(metaPath, `isn't valid JSON (${err.message})`);
    continue;
  }
  for (const key of REQUIRED) if (meta[key] == null) fail(metaPath, `missing "${key}"`);

  const listed = new Set((meta.files ?? []).map((f) => f.path));
  for (const path of listed) {
    if (path.includes("..") || path.startsWith("/"))
      fail(metaPath, `file path "${path}" must stay inside the folder`);
    else if (!existsSync(join(dir, path))) fail(metaPath, `lists "${path}", which doesn't exist`);
  }

  for (const file of walk(dir)) {
    const rel = relative(dir, file);
    if (/ 2(\.[^.]+)?$/.test(rel) || rel === ".DS_Store") continue;
    if (rel !== "metadata.json" && rel !== "README.md" && !listed.has(rel))
      fail(file, "isn't listed in metadata.json files");
    if (!ALLOWED.has(extname(file).toLowerCase()))
      fail(file, `file type "${extname(file) || "(none)"}" isn't allowed`);
    if (statSync(file).size > MAX_BYTES) fail(file, "is larger than 256 KB");

    const text = readFileSync(file, "utf8");
    if (text.includes("\u0000")) fail(file, "looks like a binary file");
    text.split("\n").forEach((line, i) => {
      for (const [re, why] of PRIVATE)
        if (re.test(line)) fail(`${file}:${i + 1}`, `contains ${why}`);
      if (/\.(ps1|psm1)$/i.test(file))
        for (const [re, why] of RISKY) if (re.test(line)) fail(`${file}:${i + 1}`, why);
    });
  }
}

if (problems.length) {
  console.error("Catalog problems:\n");
  console.error(problems.map((p) => `  ${p}`).join("\n"));
  console.error("\nSee catalog/README.md for the rules.");
  process.exit(1);
}
console.log(`Checked ${items.length} catalog item(s): no problems.`);
