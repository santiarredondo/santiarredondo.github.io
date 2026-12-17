// Finds icons in Microsoft's Azure icon download and copies the ones a diagram needs into
// src/assets/azure-icons/, unchanged, under a clean name. The download itself stays out of git.
// Get it from the Azure Architecture Center and unzip it at the repo root.
//
//   node scripts/azure-icons.mjs list [words]    search icons by name, e.g. list key vault
//   node scripts/azure-icons.mjs add <id>...     copy icons in, e.g. add key-vaults users
//
// Set AZURE_ICONS_DIR to read the download from somewhere else.
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";

const PACK = process.env.AZURE_ICONS_DIR ?? "Azure_Public_Service_Icons/Icons";
const OUT = "src/assets/azure-icons";
const NAMES = join(OUT, "names.json");

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function readPack() {
  if (!existsSync(PACK)) {
    console.error(
      `No icon download at ${PACK}. Download the Azure icons from the Azure Architecture Center, ` +
        "unzip them at the repo root, or set AZURE_ICONS_DIR.",
    );
    process.exit(1);
  }
  // The same icon often sits in several category folders. Keep one copy per distinct file.
  const byHash = new Map();
  for (const category of readdirSync(PACK, { withFileTypes: true })) {
    if (!category.isDirectory()) continue;
    for (const file of readdirSync(join(PACK, category.name))) {
      if (!file.endsWith(".svg")) continue;
      const path = join(PACK, category.name, file);
      const hash = createHash("sha1").update(readFileSync(path)).digest("hex");
      if (byHash.has(hash)) continue;
      const stem = basename(file, ".svg");
      const raw = stem.replace(/^\d+\s*-icon-service-/, "");
      const number = stem.match(/^\d+/)?.[0] ?? "";
      byHash.set(hash, {
        path,
        number,
        category: category.name,
        name: raw.replace(/-/g, " ").trim(),
        id: slugify(raw),
      });
    }
  }
  // Different icons with the same name get their category added to the id, then their file
  // number if that still clashes.
  const icons = [...byHash.values()];
  const dedupe = (suffix) => {
    const count = new Map();
    for (const i of icons) count.set(i.id, (count.get(i.id) ?? 0) + 1);
    for (const i of icons) if (count.get(i.id) > 1) i.id = `${i.id}--${suffix(i)}`;
  };
  dedupe((i) => slugify(i.category));
  dedupe((i) => i.number);
  return icons.sort((a, b) => a.id.localeCompare(b.id));
}

const [command, ...args] = process.argv.slice(2);

if (command === "list") {
  const words = args.map((w) => w.toLowerCase());
  const hits = readPack().filter((i) => words.every((w) => i.name.toLowerCase().includes(w)));
  for (const i of hits) console.log(`${i.id.padEnd(48)} ${i.name}  (${i.category})`);
  console.log(`\n${hits.length} icon${hits.length === 1 ? "" : "s"}.`);
} else if (command === "add" && args.length) {
  const icons = new Map(readPack().map((i) => [i.id, i]));
  mkdirSync(OUT, { recursive: true });
  const names = existsSync(NAMES) ? JSON.parse(readFileSync(NAMES, "utf8")) : {};
  let failed = false;
  for (const id of args) {
    const icon = icons.get(id);
    if (!icon) {
      console.error(
        `No icon with id "${id}". Search with: node scripts/azure-icons.mjs list <words>`,
      );
      failed = true;
      continue;
    }
    copyFileSync(icon.path, join(OUT, `${id}.svg`));
    names[id] = icon.name;
    console.log(`Added ${id} (${icon.name})`);
  }
  const sorted = Object.fromEntries(Object.entries(names).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(NAMES, JSON.stringify(sorted, null, 2) + "\n");
  process.exit(failed ? 1 : 0);
} else {
  console.log(
    "Usage:\n  node scripts/azure-icons.mjs list [words]\n  node scripts/azure-icons.mjs add <id>...",
  );
  process.exit(command ? 1 : 0);
}
