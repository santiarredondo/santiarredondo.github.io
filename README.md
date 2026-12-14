# santiarredondo.github.io

Source for my site: tutorials, product updates and news on Copilot Studio, Microsoft 365 Copilot,
Azure and Intune. Built with [Astro](https://astro.build) and deployed to GitHub Pages.

## Run it locally

Needs Node 22.23.4 or later (see `.nvmrc`).

```bash
nvm use
npm ci
npm run dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server at <http://localhost:4321> |
| `npm run build` | Builds the site into `dist/` and creates the search index |
| `npm run ci` | Runs every check that CI runs on pull requests |
| `npm run a11y` | Accessibility check (axe) on a running preview, in light and dark themes |
| `SHOW_DRAFTS=true npm run build` | Builds with drafts included, the same way pull request previews do |

## Writing a post

```bash
npm run new -- post "Title of the article"
npm run new -- tutorial "Title" --series copilot-studio-zero-to-production
npm run new -- update "Title" --product "Copilot Studio"
npm run new -- news "Title" --source https://learn.microsoft.com/...
```

New files start as `draft: true`. Drafts show in `npm run dev` with a red "Draft" badge, and
never appear on the live site. Set `draft: false` when it's ready.

- Topics come from a fixed list in `src/lib/taxonomy.ts`. Add a topic there before you use it.
- In `.mdx` files you can use `<Callout>`, `<Tabs>` with `<Tab label="...">`, `<Steps>` and
  `<Figure>` without importing them.
- Tutorials: add `lastVerified: YYYY-MM-DD` only after you've run every step yourself.
- News: the build won't publish a news item until `myTake` has your commentary.

## Daily news drafts

Every morning a workflow reads the feeds in [`scripts/news-sources.yml`](scripts/news-sources.yml)
and opens one pull request, **News drafts to review**, with a draft for each new item. For each
draft you want to publish: rewrite the description, add `myTake`, replace the TODO with a short
summary in your own words, delete the comment holding the source's text, and set
`draft: false`. Delete the drafts you don't want, then merge. Merging records every item as
seen, so nothing comes back.

- Run it yourself: `npm run news` (add `-- --dry-run` to only list what it would draft).
- Add or remove feeds in `scripts/news-sources.yml`. Check each feed's terms first.
- CI won't merge a post set to publish while it still has a TODO or DRAFT marker.
- Updates and news are also collected week by week at `/digest/`, with a feed at
  `/feeds/digest.xml` that newsletter services can turn into an email.

## Labs

A lab is a course split into modules. Add a course as `src/content/courses/<id>.yaml` (title,
level, badge) and its modules as `src/content/labs/<course-id>/<nn>-<name>.mdx` with `course`,
`order`, `minutes` and `objectives` in the front matter. Readers mark modules complete and tick
`<Checklist>` items; both are saved in their browser only, never sent anywhere.

## Catalog

Downloadable scripts, queries, policies and agents live in [`catalog/`](catalog/README.md), one
folder per item with a `metadata.json`. `npm run validate:catalog` checks file types, sizes,
unlisted files, secrets and tenant details, and scripts that download and run code. It runs in
CI. Every download on the site opens a "test it in a test tenant first" dialog. Set `tested` in
`metadata.json` only after you've run the item yourself.

## Monthly maintenance

On the 1st of each month a workflow opens two things:

- An issue, **Monthly maintenance**, listing published tutorials, labs and catalog items that
  were never verified or were last verified more than 90 days ago, open Dependabot pull
  requests, open broken-link reports, and (every quarter) a taxonomy, redirects and feeds review.
- A pull request with a draft roundup of last month's posts. Write the intro and trim it.

Run the pieces yourself:

- `npm run stale` lists content to re-verify.
- `npm run roundup -- 2026-11` drafts a roundup for a given month.
- `npm run crosspost -- posts/<id>` writes a Dev.to, LinkedIn and Tech Community summary of a
  published post to `crosspost/` (git-ignored). Each links back here; the Dev.to version sets
  `canonical_url`, so search engines treat this site as the original.

## Moving or retiring a post

Add the old path and its new home to [`redirects.json`](redirects.json), for example
`{ "/articles/old-name/": "/articles/new-name/" }`. The build writes a page at the old URL that
sends readers on and tells search engines where the content lives now. To retire a post with no
replacement, redirect it to the closest topic page.

## Checks on every pull request

- **CI** (required to merge): Markdown lint, spelling, formatting, type and schema checks, build.
- **Quality**: builds the site with drafts, then runs an accessibility check (axe, WCAG 2.2 AA,
  both themes), Lighthouse (performance, accessibility, best practices and SEO), and an internal
  link check. A comment on the pull request links to the built site, screenshots of changed
  posts and the Lighthouse reports.
- **Weekly link check**: every Monday, checks links to other sites and opens an issue if any
  are broken.

## Turning on comments

Comments use [giscus](https://giscus.app) and stay hidden until set up:

1. In the repo's settings, turn on **Discussions** and create a category called `Comments`.
2. Install the [giscus app](https://github.com/apps/giscus) on this repo.
3. On [giscus.app](https://giscus.app), enter the repo name to get its `repoId` and
   `categoryId`, and paste them into `GISCUS` in `src/config.ts`.

## Planning

- [Build plan](microsoft-tech-hub-build-plan.md): what the site is and why
- [Implementation roadmap](IMPLEMENTATION-ROADMAP.md): milestones and tasks
- [Decisions](docs/decisions.md)

The code is MIT licensed. The articles are not, unless a post says otherwise.
