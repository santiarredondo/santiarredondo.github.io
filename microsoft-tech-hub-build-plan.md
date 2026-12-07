# Microsoft Tech Hub on GitHub Pages: Build Plan

A full plan for a GitHub Pages site covering articles, product updates, tutorials and news for Copilot Studio, Microsoft 365 Copilot, Azure, Intune and the wider Microsoft ecosystem.

## 1. What your four inspirations actually run on

I looked at all four sites and repos. They use four different stacks, which is the most useful finding for this plan.

| Site | Stack | What to borrow |
|---|---|---|
| mcscatblog (The Custom Engine) | Jekyll with the Chirpy theme | Topic-led homepage, featured posts, categories and tags, archives, authors page, resources page, RSS feed, light/dark/system theme, Algolia search |
| Agent Academy | VitePress | Course ranks with sequential lessons, sidebar navigation, built-in search, "Recent Changes" page, videos page, events, badges, markdown linting and spell check in the repo |
| MCS Labs | Jekyll with Minimal Mistakes | Modules, labs, events and workshops as separate content types, high-contrast and text-size accessibility controls, site search, backlog tracker page, embedded chat assistant built in Copilot Studio |
| Copilot Studio Gallery | Astro, Tailwind CSS, React Flow, static deploy | Filterable catalog, contributor directory, JSON catalog endpoint, giscus comments, PR validation in CI, auto-generated third-party notices |

**Recommendation: build on Astro.** It is the only one of the four that can do all of the following in one project: a blog, a docs-style tutorial section, a filterable catalog and interactive components, with zero JavaScript by default and a first-class GitHub Pages deploy action. Jekyll (the blog and labs sites) is simpler but weak at filtering and custom UI. VitePress is excellent for courses but awkward for a blog with taxonomies. Astro lets you copy the best of each.

## 2. Goals and scope

**Content pillars**

1. Copilot Studio (agents, MCP, orchestration, governance, ALM)
2. Microsoft 365 Copilot (Chat, Cowork, declarative agents, extensibility)
3. Azure (AI Foundry, AI Search, Entra, networking and ops as you choose)
4. Intune and endpoint management (policies, Autopilot, Defender integration, security baselines)
5. Microsoft and tech news (curated commentary, not just links)

**Content types** (each becomes an Astro content collection)

| Type | Purpose | Length | Cadence target |
|---|---|---|---|
| Article | Opinion, deep dive, architecture | 1,000 to 2,500 words | 2 per month |
| Tutorial | Step-by-step, reproducible | Varies, part of a series | 2 per month |
| Update | "What changed" for a product or release | 200 to 600 words | Weekly |
| News brief | Curated item with your take and source link | 100 to 300 words | 2 to 3 per week |
| Lab / course | Multi-module learning path (Academy style) | Many modules | Quarterly |
| Resource | Evergreen links, cheat sheets, templates | n/a | As needed |

**Success measures:** Lighthouse 95+ in all four categories, search results under 200 ms, every post builds with valid metadata, and a new post goes from draft to live in under 10 minutes.

## 3. Architecture

```
Git repo (Markdown/MDX + assets)
   -> Pull request: lint, spellcheck, link check, type check, build
   -> Merge to main
   -> GitHub Actions: astro build + Pagefind index
   -> GitHub Pages (static CDN)
   -> Optional: custom domain, analytics, comments (giscus)
```

No server, no database, no paid hosting. Everything is files in Git, which is also how your inspirations work.

**Repository layout**

```
/src
  /content
    /posts        (articles)
    /tutorials    (series + parts)
    /updates      (product update posts)
    /news         (short briefs)
    /labs         (course/lab modules)
    /authors
  /components     (Card, TagFilter, TOC, Callout, SeriesNav, ThemeToggle...)
  /layouts        (Base, Post, Tutorial, Lab)
  /pages          (index, categories, tags, archives, search, about, rss)
  /lib            (taxonomy, reading-time, related-posts)
  content.config.ts   (Zod schemas)
/public           (favicon, og images, CNAME)
/scripts          (validators, news-ingest)
/.github/workflows (ci.yml, deploy.yml, news.yml)
```

## 4. Libraries and tooling

Use the current stable release of each when you scaffold; pin exact versions in `package-lock.json`.

**Core**

| Need | Library | Why |
|---|---|---|
| Framework | `astro` | Static output, content collections, islands |
| Styling | `tailwindcss` plus `@tailwindcss/typography` | Same approach as the Gallery; typography plugin styles rendered Markdown |
| Content | Astro content collections plus `zod` | Typed front matter; build fails on bad metadata |
| MDX | `@astrojs/mdx` | Embed components (callouts, tabs, steppers) in posts |
| Syntax highlighting | Shiki (built in) plus `astro-expressive-code` | Line highlights, filenames, copy button, diff blocks. Important for PowerShell, YAML, KQL, JSON |
| Sitemap | `@astrojs/sitemap` | SEO |
| RSS | `@astrojs/rss` | Feed per site and per category |
| Search | `pagefind` | Static search index built at deploy time, no server, no API keys |
| Interactivity | `@astrojs/react` (only where needed) | Filterable catalog and diagrams |
| Diagrams | `mermaid` (client-rendered) or `rehype-mermaid` (build-time) | Architecture and flow diagrams in posts |
| Flow visuals | `@xyflow/react` (React Flow) | Only if you build a Gallery-style workflow viewer |
| Images | `astro:assets` plus `sharp` | Automatic resizing and WebP/AVIF |
| Icons | `astro-icon` or `lucide` | Consistent iconography |
| Social cards | `satori` plus `@resvg/resvg-js` | Auto-generate Open Graph images per post |
| Comments | giscus (GitHub Discussions) | Same as the Gallery; free, no tracking |
| Reading time / TOC | `reading-time`, `rehype-slug`, `rehype-autolink-headings` | Standard blog features |

**Quality gates (borrowed from Agent Academy and the Gallery)**

| Check | Tool |
|---|---|
| Markdown style | `markdownlint-cli2` |
| Spelling with a custom dictionary (Microsoft product names) | `cspell` |
| Type and schema check | `astro check` |
| Broken links | `lychee` (GitHub Action) |
| Formatting | `prettier` with `prettier-plugin-astro` |
| Performance and accessibility | Lighthouse CI, `@axe-core/playwright` |
| Dependency updates | Dependabot or Renovate |

**Optional authoring conveniences**

- **Decap CMS or Pages CMS** for a browser-based editor that commits to GitHub. Good if you want to draft from a phone.
- **VS Code snippets** plus a `new-post` script (`npm run new:post`) that scaffolds front matter.
- **GitHub Copilot instructions file** (`.github/copilot-instructions.md`) with your writing style and front matter rules. The Gallery repo ships `AGENTS.md` and `CLAUDE.md` for the same reason.

## 5. Content model

Define these Zod schemas in `content.config.ts`. A post that does not match fails the build.

**Shared fields:** `title`, `description` (under 160 characters), `date`, `updated`, `author`, `pillar` (enum: copilot-studio, m365-copilot, azure, intune, news), `topics` (controlled list), `tags` (free), `draft`, `featured`, `cover`, `coverAlt`.

**Tutorial extras:** `series`, `order`, `difficulty` (beginner, intermediate, advanced), `timeToComplete`, `prerequisites[]`, `licensing` (what the reader needs), `lastVerified` (date you last ran the steps).

**Update extras:** `product`, `releaseDate`, `status` (preview, GA, retired), `sourceUrl`, `actionRequired` (boolean).

**News extras:** `sourceUrl`, `sourceName`, `myTake`.

**Lab/course extras:** `course`, `module`, `estimatedMinutes`, `badge`.

The `lastVerified` field matters. Microsoft products change fast, and your inspirations show it: Agent Academy now has parallel tracks for the standard and Microsoft Copilot harnesses, and the CAT blog posts reference renamed features. Show a visible "Last verified" badge, and turn it amber after 90 days.

## 6. Information architecture and pages

**Top navigation:** Home, Articles, Tutorials, Updates, News, Labs, Resources, About.

| Page | Contents | Inspired by |
|---|---|---|
| Home | Hero, 3 featured posts, latest by type, topic tiles with post counts | CAT blog |
| Topics | One page per pillar, with sub-topic chips | CAT blog categories |
| Tags and Archives | Tag cloud, year/month archive | CAT blog |
| Tutorials index | Series cards with difficulty, time, progress | Agent Academy |
| Series / lab page | Sidebar of lessons, prev/next, completion checklist (localStorage) | Agent Academy, MCS Labs |
| Updates | Timeline filterable by product and status | Agent Academy "Recent Changes" |
| News | Card grid with source badge and "my take" | Custom |
| Catalog (later) | Filterable templates, scripts, policies, agent samples with Contains-style filters | Gallery |
| Resources | Curated links, cheat sheets, downloads | CAT blog resources |
| Search | Pagefind UI with filters by pillar and type | MCS Labs, Academy |
| About / Authors | Bio, disclaimer, contact | CAT blog |

**Post-page features:** table of contents, reading time, copyable code blocks, callouts (Note, Tip, Warning, Preview), screenshots with zoom, series navigation, related posts, giscus comments, share links, "Edit on GitHub" link, and "Last verified" badge.

**Site-wide features:** light/dark/system theme, an accessibility panel (text size, high contrast) like MCS Labs, skip links, keyboard navigation, RSS, sitemap, canonical URLs, and Open Graph cards.

## 7. Design direction

- Pick one accent colour that is not Microsoft's logo palette so the site reads as independent. Use a single sans-serif family plus a monospace family for code.
- Build a small token system in Tailwind: colours, spacing, radius, shadow. Dark mode as a first-class design, not an afterthought.
- Component set to design first: Card, Badge (pillar/status/difficulty), Callout, CodeBlock, Steps, Tabs (for PowerShell vs Portal vs CLI), Table, Figure, SeriesNav.
- Tutorials benefit from a **Tabs** component: "Portal / PowerShell / Graph API" tabs are essential for Azure and Intune content.
- Meet WCAG 2.2 AA: contrast, focus states, alt text enforced by schema (`coverAlt` required).

## 8. Implementation roadmap

### Phase 0: Decisions (1 day)

- Choose the repo type. A user site (`<username>.github.io`) needs no base path. A project site needs `base: '/repo-name'` in `astro.config.mjs`, which the Gallery also uses.
- Choose the name, domain (optional) and brand.
- Write a one-page editorial policy: audience, tone, what you will not publish (no confidential or NDA material, no customer data, no tenant identifiers or secrets in screenshots).
- Decide licensing: code under MIT, content under CC BY 4.0 or all rights reserved. Check each inspiration repo's LICENSE before reusing any code or text.

### Phase 1: Foundation (week 1)

1. Create the repo and scaffold Astro with TypeScript strict mode.
2. Add Tailwind, typography plugin, MDX, sitemap, RSS and React integrations.
3. Create `deploy.yml` using GitHub's official Pages workflow with the Astro action. In repo Settings > Pages, set Source to **GitHub Actions**.
4. Create `ci.yml` to run on pull requests: lint, spellcheck, `astro check`, build.
5. Add branch protection on `main` so every change goes through a PR and CI.
6. Base layout, header, footer, theme toggle, 404 page.

**Exit criteria:** an empty site deploys automatically on merge and passes CI.

### Phase 2: Content system (week 2)

1. Implement the collections and Zod schemas from section 5.
2. Build post, tutorial and update layouts.
3. Components: callouts, tabs, steps, code block via Expressive Code, figure with zoom.
4. Taxonomy pages: topics, tags, archives, authors.
5. Pagination and "related posts" logic (shared topics weighted over tags).
6. Seed 5 to 8 real posts so layouts are tested against real content, not lorem ipsum.
7. `npm run new:post` scaffolding script.

**Exit criteria:** you can write and publish a tutorial series with navigation end to end.

### Phase 3: Discovery and polish (week 3)

1. Pagefind search with pillar and type filters.
2. RSS per type and per pillar; sitemap; JSON-LD structured data (`BlogPosting`, `TechArticle`, `BreadcrumbList`).
3. Social card generation with Satori.
4. giscus comments (enable GitHub Discussions, install the giscus app, set the repo and category IDs in a config file; these IDs are not secrets).
5. Accessibility panel, high-contrast mode, `axe` tests.
6. Lighthouse CI budgets in the pipeline.
7. Analytics: privacy-friendly options such as Plausible, Umami or GoatCounter, or Microsoft Clarity as the Gallery uses. Add a cookie/consent notice if you use anything that sets cookies.

### Phase 4: Updates and news automation (week 4)

This is what makes the site a live source rather than a static blog.

1. **Ingestion workflow** (`news.yml`, scheduled daily): a Node script reads RSS/Atom feeds from sources you choose (for example the Microsoft 365 Roadmap, Azure updates, Microsoft Tech Community blogs, Microsoft Learn "What's new" pages, Intune release notes, the Copilot Studio blog). Verify each feed URL and its terms of use before wiring it in.
2. The script writes **draft** news items (`draft: true`, title, source link, date, one-line summary) and opens a PR. You review, add "my take", and merge. Never auto-publish aggregated content without commentary.
3. Use `fast-xml-parser` or `rss-parser`, plus a `seen.json` file for de-duplication.
4. Optional: use an LLM step in the Action to draft a neutral summary for your edit. Keep a human in the loop and label AI-assisted drafts in your editorial policy.
5. A weekly "digest" page generated from that week's updates, with an email-ready RSS feed (use a newsletter service that ingests RSS).

### Phase 5: Labs and catalog (weeks 5 to 8)

1. Lab/course layout modelled on Agent Academy: rank or level, modules, estimated time, badge, and a progress checklist stored in `localStorage`.
2. A catalog section for downloadable assets (PowerShell scripts, Intune configuration profiles as JSON, Copilot Studio solution samples, KQL queries). Use the Gallery model: one folder per item with `metadata.json`, a CI validator for the metadata and file safety, and a trust warning before downloads.
3. Client-side filter UI in React with URL-synced filters so filtered views are shareable.
4. A "Contains" style filter (for example, items that include both an MCP server and a skill).

### Phase 6: Launch and growth (ongoing)

- Soft launch with 10 or more posts so the site does not look empty.
- Submit sitemap to Google Search Console and Bing Webmaster Tools.
- Cross-post summaries with canonical links back to your site (LinkedIn, Tech Community, Dev.to) and share each post.
- Add a monthly maintenance routine (section 11).

## 9. CI/CD pipeline detail

**On pull request:** install with `npm ci`, run markdownlint, cspell, prettier check, `astro check`, build, lychee on changed files, Lighthouse CI on a preview build, and a custom validator script (front matter dates, image alt text present, no secrets patterns such as GUIDs next to "tenant" or "secret").

**On merge to main:** build, run Pagefind, upload the Pages artifact, deploy.

**Scheduled:** daily news ingest, weekly full-site link check, monthly dependency update PRs.

**Preview deployments:** GitHub Pages does not give per-PR previews natively. Options are an Actions artifact of the built site for download, or a free-tier preview host such as Cloudflare Pages or Netlify used for previews only.

## 10. Content strategy and the first 30 days

**Starter series to build credibility fast**

1. *Copilot Studio from zero to production*: environment setup, first agent, knowledge sources, tools and MCP, governance, ALM. Mirrors the Recruit-to-Operative arc without copying it.
2. *Intune in practice*: Autopilot walkthrough, compliance policies, app deployment, troubleshooting with logs.
3. *Azure for agent builders*: AI Search for RAG, Entra app registrations and OAuth for MCP, Application Insights for agent telemetry.

**Suggested first month**

| Week | Output |
|---|---|
| 1 | "Why this site exists" article, 1 tutorial, 3 news briefs |
| 2 | Tutorial part 2, first "What changed this month" update post, 3 news briefs |
| 3 | Deep-dive article, tutorial part 3, resources page v1 |
| 4 | Monthly roundup, Intune tutorial, retrospective on the site build itself |

Writing the build of the site as a post is cheap, honest content and shows off Astro, Pagefind and your Actions workflow.

**Style guide (steal from Agent Academy's `WRITING_STYLE.md` idea):** task-first headings, one goal per tutorial, state prerequisites and licensing up front, show the expected result after each step, always include a "Troubleshooting" section, and mark preview features explicitly.

## 11. Governance, legal and risk

| Risk | Mitigation |
|---|---|
| Content goes stale as products change | `lastVerified` field, amber badge after 90 days, monthly review of the 10 most-viewed posts |
| Trademark confusion | Visible disclaimer that the site is independent and not affiliated with Microsoft; do not use Microsoft logos as your own branding; follow Microsoft's trademark guidance (the Academy repo links it) |
| Copied text or images | Write in your own words, link to Microsoft Learn rather than reproducing it, take your own screenshots, check licences before reusing repo code |
| Leaking tenant data in screenshots | Redaction checklist in PR template; CI pattern scan; use a demo tenant |
| Confidential or NDA information | Editorial policy; only publish from public sources and your own testing |
| Preview features change or vanish | Preview badge component; revisit within 60 days of GA announcements |
| Aggregated news seen as scraping | Link out with a short summary, add your commentary, respect each source's terms and robots rules |
| Downloads cause harm | Review scripts before publishing, version them, include a trust and test-in-lab warning like the Gallery's acknowledgement gate |
| GitHub Pages limits | Sites should stay within the published size and bandwidth limits (check current GitHub docs); host large videos on YouTube or Stream |

**Monthly maintenance:** merge dependency PRs, review the link-check report, update stale tutorials, review analytics for top and zero-traffic pages, and publish the monthly roundup.

## 12. Decision points to settle before you start

1. **Site type and URL:** user site, project site, or custom domain.
2. **Astro custom build vs Starlight:** Starlight is a docs framework for Astro that gives you sidebar, search and versioning for free. If tutorials and labs will dominate the site, use Starlight for `/learn` and the custom blog layouts for everything else. If blog content dominates, stay custom.
3. **Search:** Pagefind (recommended, free, private) vs Algolia (the CAT blog uses it; better ranking, but requires an account and API key management).
4. **Comments:** giscus on every post, or only on tutorials and labs.
5. **Newsletter:** yes or no. If yes, choose the provider early because it shapes the RSS design.
6. **Single author or multi-author:** affects author pages and the contribution guide.
7. **Open for contributions?** If yes, add `CONTRIBUTING.md`, a PR template and a CLA-style statement as the Microsoft repos do.

## 13. Immediate next steps

1. Confirm the decisions in section 12.
2. Create the repo and scaffold Astro with the Phase 1 integrations.
3. Define the content schemas and write the first real tutorial.
4. Wire the deploy workflow and ship an empty but live site on day one.

I can also generate the starter files for you: `astro.config.mjs`, `content.config.ts`, the GitHub Actions workflows, and the post templates. Tell me whether you want a user site or project site and I will tailor them.
