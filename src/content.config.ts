import { defineCollection, reference } from "astro:content";
import type { SchemaContext } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { DIFFICULTIES, PILLAR_IDS, TOPIC_IDS, UPDATE_STATUSES } from "./lib/taxonomy";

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

export const collections = { posts, tutorials, updates, news, series, authors };
