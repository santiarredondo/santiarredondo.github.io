import { defineCollection, reference } from "astro:content";
import type { SchemaContext } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import {
  CATALOG_CONTENT_IDS,
  CATALOG_TYPE_IDS,
  DIFFICULTIES,
  PILLAR_IDS,
  TOPIC_IDS,
  UPDATE_STATUSES,
} from "./lib/taxonomy";

const markdown = (dir: string) =>
  glob({ pattern: "**/[^_]*.{md,mdx}", base: `./src/content/${dir}` });

// Fields every published piece shares.
const base = ({ image }: SchemaContext) =>
  z.object({
    title: z.string().min(5).max(110),
    description: z.string().min(30).max(160),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: reference("authors"),
    pillar: z.enum(PILLAR_IDS),
    topics: z.array(z.enum(TOPIC_IDS)).min(1).max(4),
    tags: z.array(z.string().regex(/^[a-z0-9-]+$/, "Tags are lowercase-with-dashes")).default([]),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    cover: image().optional(),
    coverAlt: z.string().optional(),
  });

const requireCoverAlt = <T extends { cover?: unknown; coverAlt?: string }>(data: T) =>
  !data.cover || Boolean(data.coverAlt?.trim());
const coverAltMessage = {
  message: "coverAlt is required when a cover image is set",
  path: ["coverAlt"],
};

const posts = defineCollection({
  loader: markdown("posts"),
  schema: (ctx) => base(ctx).refine(requireCoverAlt, coverAltMessage),
});

const tutorials = defineCollection({
  loader: markdown("tutorials"),
  schema: (ctx) =>
    base(ctx)
      .extend({
        series: reference("series"),
        order: z.number().int().positive(),
        difficulty: z.enum(DIFFICULTIES),
        minutes: z.number().int().positive(),
        prerequisites: z.array(z.string()).default([]),
        licensing: z.array(z.string()).default([]),
        // The date you last ran every step yourself. Leave it out until you have.
        lastVerified: z.coerce.date().optional(),
      })
      .refine(requireCoverAlt, coverAltMessage),
});

const updates = defineCollection({
  loader: markdown("updates"),
  schema: (ctx) =>
    base(ctx)
      .extend({
        product: z.string(),
        status: z.enum(UPDATE_STATUSES),
        // When the status takes effect. For "retiring" and "retired" this is the retirement
        // date, which puts the update on the retirement radar and in its calendar feed.
        releaseDate: z.coerce.date().optional(),
        sourceUrl: z.url(),
        actionRequired: z.boolean().default(false),
      })
      .refine(requireCoverAlt, coverAltMessage),
});

const news = defineCollection({
  loader: markdown("news"),
  schema: (ctx) =>
    base(ctx)
      .extend({
        sourceUrl: z.url(),
        sourceName: z.string(),
        myTake: z.string().default(""),
      })
      .refine(requireCoverAlt, coverAltMessage)
      // A news item can't go live without your own commentary.
      .refine((d) => d.draft || d.myTake.trim().length > 0, {
        message: "myTake is required before a news item can be published (draft: false)",
        path: ["myTake"],
      }),
});

const series = defineCollection({
  loader: glob({ pattern: "*.{yaml,yml}", base: "./src/content/series" }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    pillar: z.enum(PILLAR_IDS),
    difficulty: z.enum(DIFFICULTIES),
  }),
});

const authors = defineCollection({
  loader: glob({ pattern: "*.{yaml,yml}", base: "./src/content/authors" }),
  schema: z.object({
    name: z.string(),
    bio: z.string(),
    github: z.string().optional(),
    linkedin: z.url().optional(),
  }),
});

// Labs: hands-on courses split into modules, with progress saved in the reader's browser.
const courses = defineCollection({
  loader: glob({ pattern: "*.{yaml,yml}", base: "./src/content/courses" }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(220),
    pillar: z.enum(PILLAR_IDS),
    level: z.number().int().positive(),
    levelName: z.string(),
    badge: z.string(),
  }),
});

const labs = defineCollection({
  loader: markdown("labs"),
  schema: z.object({
    title: z.string().min(5).max(110),
    description: z.string().min(30).max(160),
    course: reference("courses"),
    order: z.number().int().positive(),
    minutes: z.number().int().positive(),
    objectives: z.array(z.string()).min(1),
    prerequisites: z.array(z.string()).default([]),
    lastVerified: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

// Catalog: one folder per item under catalog/, described by its metadata.json.
const catalog = defineCollection({
  loader: glob({
    pattern: "*/metadata.json",
    base: "./catalog",
    generateId: ({ entry }) => entry.split("/")[0]!,
  }),
  schema: z.object({
    title: z.string().min(5).max(90),
    description: z.string().min(30).max(200),
    type: z.enum(CATALOG_TYPE_IDS),
    products: z.array(z.enum(PILLAR_IDS)).min(1),
    contains: z.array(z.enum(CATALOG_CONTENT_IDS)).min(1),
    author: reference("authors"),
    version: z.string().regex(/^\d+\.\d+\.\d+$/, "Use a version like 1.0.0"),
    updated: z.coerce.date(),
    // The date you last ran it in a test tenant. Leave it out until you have.
    tested: z.coerce.date().optional(),
    requirements: z.array(z.string()).default([]),
    permissions: z.array(z.string()).default([]),
    files: z.array(z.object({ path: z.string(), description: z.string() })).min(1),
    license: z.string().default("MIT"),
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  posts,
  tutorials,
  updates,
  news,
  series,
  authors,
  courses,
  labs,
  catalog,
};
