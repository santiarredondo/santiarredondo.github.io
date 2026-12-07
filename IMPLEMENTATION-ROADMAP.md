# Implementation Roadmap: Microsoft Tech Hub

Companion to [microsoft-tech-hub-build-plan.md](microsoft-tech-hub-build-plan.md). That document says **what** to build. This one says **in what order, with which exact packages, and how you know each step is done.**

Checked on 6 Dec 2026 against the live inspiration repos and the npm registry.

---

## 1. Review of the existing build plan

The build plan holds up. I checked its stack claims against the four repos and they are right:

| Repo | Confirmed stack | Useful files to study |
|---|---|---|
| `microsoft/copilot-studio-gallery` | Astro 7, React 19, Tailwind 4 (Vite plugin), `@xyflow/react`, TypeScript 6, Node ≥ 22 | `astro.config.mjs`, `scripts/import-submissions.ts`, `.github/workflows/ci.yml`, `AGENTS.md` |
| `microsoft/agent-academy` | VitePress 2 (alpha), Mermaid, markdownlint-cli2, Playwright, cspell | `WRITING_STYLE.md`, `CUSTOM-COMPONENTS.md`, `cspell.json`, `validate-frontmatter.yml` |
| `microsoft/mcs-labs` | Jekyll, pa11y-ci, Lighthouse CI | `.pa11yci.json`, `lighthouserc.json`, `a11y.yml`, `_data/` |
| `microsoft/mcscatblog` | Jekyll (Chirpy) | `pr-blog-preview.yml`, `pr-blog-preview-comment.yml`, `CLAUDE.md` |

All four are **MIT licensed**, so you can reuse code (workflows, scripts, components) if you keep the copyright notice. That covers code only. Do not copy their written content, images or Microsoft branding.

### Things to correct or tighten

1. **Tailwind 4 setup is different from older guides.** Use `@tailwindcss/vite` in `astro.config.mjs` and put design tokens in CSS with `@theme`. Do not use the old `@astrojs/tailwind` integration or `tailwind.config.js`. The Gallery repo shows the working setup.
2. **Per-PR previews are possible.** The build plan says GitHub Pages cannot do them. The CAT blog does it with `pr-blog-preview.yml`, which builds the PR and posts a comment. Copy that pattern instead of adding Netlify or Cloudflare.
3. **Accessibility gate:** MCS Labs runs `pa11y-ci` and Lighthouse CI as separate workflows. That is simpler than wiring `@axe-core/playwright` yourself. Start with pa11y-ci and add Playwright later if you need it.
4. **Mermaid:** `rehype-mermaid` (rendered at build time) pulls in Playwright and slows CI. Render Mermaid in the browser, inside an island that only loads on pages that have a diagram.
5. **Timeline is tight for one person.** Eight weeks to labs and catalog assumes full-time work. Section 3 below defines an **MVP cut line** so you can launch after roughly three weeks of part-time work and build the rest after launch.
6. **The Starlight question (decision 2):** I recommend **custom Astro only**. Running Starlight next to custom blog layouts means keeping two design systems in step. The Academy-style lesson sidebar plus previous/next links is about a day of work in custom Astro.

---

## 2. Pinned starting stack

Versions are the current `latest` on npm as of 6 Dec 2026. Scaffold with these, commit `package-lock.json`, and let Dependabot raise future versions.

```bash
npm create astro@latest -- --template minimal --typescript strict
```

```bash
npm i astro@^7.4 @astrojs/mdx @astrojs/sitemap @astrojs/rss @astrojs/react react react-dom astro-expressive-code reading-time
```

```bash
npm i -D tailwindcss@^4.3 @tailwindcss/vite @tailwindcss/typography @astrojs/check typescript pagefind@^1.6 markdownlint-cli2 cspell prettier prettier-plugin-astro tsx
```

Add these later, in the phase that needs them:

| Phase | Packages |
|---|---|
| M3 | `satori`, `@resvg/resvg-js` (social cards), `@pagefind/default-ui`, `@lhci/cli`, `pa11y-ci` |
| M4 | `rss-parser` or `fast-xml-parser`, `gray-matter`, `yaml` |
| M5 | `@xyflow/react` (only if you build a workflow viewer), `mermaid` |

**Runtime:** Node 22 LTS or newer, pinned in `.nvmrc` and in `engines`.

---

## 3. Milestones

Each milestone ends with a site that deploys. Every task lists what "done" means.

```text
M0 Decisions ─► M1 Skeleton ─► M2 Content engine ─► M3 Discovery ─► ★ LAUNCH (MVP)
                                                                         │
                                         M4 News automation ◄────────────┤
                                         M5 Labs & catalog  ◄────────────┤
                                         M6 Growth & ops    ◄────────────┘
```

M4, M5 and M6 do not depend on one another. You can do them in any order after launch.

### M0: Decisions (½ day)

| # | Task | Done when |
|---|---|---|
| 0.1 | Pick the site type: user site `<user>.github.io` (recommended, no base path) or a project site | Repo created with that name |
| 0.2 | Pick the name, accent colour, and whether to use a custom domain | Written in `docs/decisions.md` |
| 0.3 | Settle the build plan's §12 decisions: comments, newsletter, number of authors, open contributions | Each one recorded as a short ADR in `docs/decisions.md` |
| 0.4 | Write the editorial policy: no NDA material, no tenant IDs, AI-assisted drafts labelled, independent-site disclaimer | `docs/editorial-policy.md` |
| 0.5 | Choose licences: MIT for code, CC BY 4.0 (or all rights reserved) for content | `LICENSE` and `LICENSE-CONTENT` |

### M1: Skeleton and pipeline (week 1)

| # | Task | Done when |
|---|---|---|
| 1.1 | Scaffold Astro, install the core packages, set up `astro.config.mjs` (`site`, `base` if it is a project site, integrations, Tailwind Vite plugin) | `npm run build` passes locally |
| 1.2 | `.github/workflows/deploy.yml`: `withastro/action`, then `actions/deploy-pages`. Set Pages source to GitHub Actions | Pushing to `main` updates the live URL |
| 1.3 | `.github/workflows/ci.yml` on PRs: `npm ci` → markdownlint → cspell → prettier --check → `astro check` → build | A PR with a typo fails CI |
| 1.4 | Branch protection on `main`: PR and green CI required | You cannot push directly to `main` |
| 1.5 | Design tokens in `src/styles/global.css` (`@theme`: colours, radius, fonts), light and dark from the start | Theme toggle follows the system setting and remembers your choice |
| 1.6 | `BaseLayout`, header and nav, footer with disclaimer, skip link, 404 page | Keyboard-only navigation works across the whole site |
| 1.7 | Repo hygiene: `.nvmrc`, `.editorconfig`, `cspell.json` with a Microsoft terms dictionary (seed it from Agent Academy's), `dependabot.yml`, PR template with a redaction checklist | Files committed |
| 1.8 | `AGENTS.md` / `CLAUDE.md` / `.github/copilot-instructions.md` covering front matter rules and writing style | AI assistants follow your conventions |

**Exit:** an empty, branded site is live and every change goes through CI.

### M2: Content engine (week 2)

| # | Task | Done when |
|---|---|---|
| 2.1 | `src/content.config.ts`: collections `posts`, `tutorials`, `updates`, `news`, `authors` using `glob()` loaders and the Zod schemas from build plan §5 | A post missing `coverAlt` or `pillar` fails the build |
| 2.2 | `src/lib/taxonomy.ts`: pillar enum, controlled topic list, helpers | Single source of truth, imported everywhere |
| 2.3 | Layouts: `PostLayout`, `TutorialLayout` (series sidebar, previous/next, prerequisites box, "Last verified" badge), `UpdateLayout` (product, status badge, action required) | Each one renders a real sample |
| 2.4 | MDX components: `Callout` (note/tip/warning/preview), `Tabs` (Portal / PowerShell / Graph / CLI), `Steps`, `Figure` (zoom), `Badge` | Usable in `.mdx` without imports, through a components map |
| 2.5 | Expressive Code with a copy button, file titles, diff, and the languages PowerShell, KQL, YAML, JSON, Bicep | Code blocks match the site theme in light and dark |
| 2.6 | Listing pages: `/articles`, `/tutorials`, `/updates`, `/news`, `/topics/[pillar]`, `/tags/[tag]`, `/archive`, `/authors/[id]` with pagination | Every link from a post's taxonomy resolves |
| 2.7 | Related posts (shared topics weighted ×3, tags ×1) and reading time | Shown at the end of each post |
| 2.8 | `npm run new -- tutorial "Title"` scaffold script (tsx) | Creates a valid file in the right folder |
| 2.9 | Write 5 to 8 **real** posts, including the first two parts of one tutorial series | Layouts tested against real content |

**Exit:** you can publish a multi-part tutorial series from start to finish.

### M3: Discovery and quality (week 3), then ★ launch

| # | Task | Done when |
|---|---|---|
| 3.1 | Pagefind: `astro build && pagefind --site dist`, `/search` page with filters for pillar and content type (`data-pagefind-filter`) | Search returns results in under 200 ms |
| 3.2 | RSS feeds: the whole site, each content type, each pillar. Sitemap. Canonical URLs | Feeds validate in the W3C validator |
| 3.3 | JSON-LD: `BlogPosting` / `TechArticle` / `BreadcrumbList` | Google Rich Results test passes |
| 3.4 | Open Graph images built at build time with Satori, one per post | Link previews show a branded card |
| 3.5 | giscus on posts and tutorials (enable Discussions, add the giscus app) | A test comment appears |
| 3.6 | `lighthouse.yml` (score budgets 95+) and `a11y.yml` (pa11y-ci), based on MCS Labs | Both run on PRs |
| 3.7 | Link checking with lychee on PRs (changed files) and weekly (whole site) | A broken link fails or opens an issue |
| 3.8 | PR preview workflow based on CAT blog's `pr-blog-preview.yml` | PRs get a preview comment |
| 3.9 | Analytics without cookies (GoatCounter, Umami or Plausible) | You can see page views |
| 3.10 | About page, Resources page v1, disclaimer, and at least 10 posts | Launch checklist complete |

**★ MVP launch:** submit the sitemap to Google Search Console and Bing Webmaster Tools, and publish a "Why this site exists" post plus a post on how you built it.

### M4: Updates and news automation (after launch, about 1 week)

| # | Task | Done when |
|---|---|---|
| 4.1 | `scripts/sources.yml`: feed URL, name, pillar. Check each feed's URL and terms by hand | List of 6 to 10 verified sources |
| 4.2 | `scripts/ingest-news.ts`: fetch, normalise, deduplicate against `data/seen.json`, write `draft: true` news files | Running it locally produces drafts |
| 4.3 | `news.yml`: runs daily on a schedule, then `peter-evans/create-pull-request` | A PR of drafts appears each morning |
| 4.4 | You add "my take" and set `draft: false` before merging. CI blocks a news item that has an empty `myTake` | No news item goes live without your commentary |
| 4.5 | (Optional) An LLM step that drafts a neutral summary, labelled `aiAssisted: true` | Label shown on the page |
| 4.6 | `/updates/digest/[week]` page and a digest RSS feed for a newsletter service | Weekly digest page generated |

### M5: Labs and catalog (after launch, 2 to 4 weeks)

| # | Task | Done when |
|---|---|---|
| 5.1 | `labs` collection (`course`, `module`, `order`, `estimatedMinutes`, `badge`) | Schema enforced |
| 5.2 | Lab layout: level or rank header, module sidebar, progress checklist saved in `localStorage` | Progress survives a page reload |
| 5.3 | `catalog/` items as folders with `metadata.json`, plus a validator script (based on the Gallery's `import-submissions.ts`) | CI rejects bad metadata or risky file types |
| 5.4 | React filter island with filters synced to the URL, including a "contains" filter | You can share a filtered URL |
| 5.5 | A download gate with a "test in a lab tenant" warning | Gate shown before every download |

### M6: Growth and operations (ongoing)

- Monthly: merge Dependabot PRs, read the link-check report, re-verify tutorials whose `lastVerified` is more than 90 days old (CI can list them), publish a monthly roundup.
- Quarterly: refresh the topic taxonomy, review analytics, retire or redirect dead content.
- Cross-post summaries to LinkedIn, Tech Community and Dev.to, with a canonical link back to your site.

---

## 4. File checklist, in build order

```text
.nvmrc
.editorconfig
astro.config.mjs
tsconfig.json
cspell.json                       # + project-words.txt (Copilot, Intune, Entra, Autopilot, KQL…)
.markdownlint.jsonc
.github/
  workflows/deploy.yml            # M1
  workflows/ci.yml                # M1
  workflows/pr-preview.yml        # M3
  workflows/lighthouse.yml        # M3
  workflows/a11y.yml              # M3
  workflows/links.yml             # M3
  workflows/news.yml              # M4
  dependabot.yml
  pull_request_template.md        # includes the redaction checklist
  copilot-instructions.md
AGENTS.md
src/
  content.config.ts               # M2
  styles/global.css               # M1 (@theme tokens)
  lib/{taxonomy,related,reading-time,og}.ts
  layouts/{Base,Post,Tutorial,Update,Lab}.astro
  components/{Header,Footer,ThemeToggle,Card,Badge,Callout,Tabs,Steps,Figure,SeriesNav,TOC,Giscus}.astro
  pages/{index,about,search,404}.astro, rss.xml.ts, [type]/…, topics/[pillar].astro, tags/[tag].astro
  content/{posts,tutorials,updates,news,labs,authors}/
scripts/{new.ts,validate-content.ts,ingest-news.ts,stale-report.ts}
public/{favicon.svg,robots.txt,CNAME?}
docs/{decisions.md,editorial-policy.md,writing-style.md}
```

---

## 5. Effort estimate (part-time, about 10 hours a week)

| Milestone | Hours | Calendar |
|---|---|---|
| M0 | 3 | Day 1 |
| M1 | 10 | Week 1 |
| M2 | 15 to 20 (plus writing) | Weeks 2 to 3 |
| M3 | 10 to 12 | Week 4 → **launch** |
| M4 | 8 to 10 | Weeks 5 to 6 |
| M5 | 20 to 30 | Weeks 7 to 10 |

Writing content takes more time than building the site. Plan to have about 10 posts drafted by the end of M2.

---

## 6. Open decisions

1. **User site or project site?** This decides `site` and `base` in the config and the repo name.
2. **Custom domain?** If yes, add `public/CNAME` and the DNS records in M1.
3. **Comments:** on every post, or only on tutorials and labs?
4. **Newsletter provider:** this affects how the M4 digest feed is shaped.
