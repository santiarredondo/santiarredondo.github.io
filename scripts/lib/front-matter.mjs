// Small helpers for scripts that read content files without running Astro.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parse as parseYaml } from "yaml";

export const files = (dir, pattern = /\.mdx?$/) =>
  !existsSync(dir)
    ? []
    : readdirSync(dir).flatMap((name) => {
        if (/ 2(\.[^.]+)?$/.test(name)) return []; // iCloud conflict copies
        const path = join(dir, name);
        if (statSync(path).isDirectory()) return files(path, pattern);
        return pattern.test(name) ? [path] : [];
      });

export const frontMatter = (file) => {
  const match = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---/);
  return match ? (parseYaml(match[1]) ?? {}) : {};
};

// The id Astro's glob loader gives an entry: its path under the collection, without extension.
export const entryId = (collection, file) =>
  relative(join("src/content", collection), file).replace(/\.mdx?$/, "");

export const DAY = 86_400_000;
export const toDate = (v) => (v == null ? null : new Date(v));
