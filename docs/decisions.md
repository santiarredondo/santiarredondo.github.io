# Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-06 | User site at `santiarredondo.github.io` | Cleaner URL, no `base` path to manage |
| 2026-12-06 | Plain Astro, no Starlight | One design system for blog, tutorials and labs |
| 2026-12-06 | Pagefind for search | Free, static, no API keys |
| 2026-12-06 | Fonts self-hosted with Fontsource | No requests to third-party font servers |
| 2026-12-06 | Node 24 in `.nvmrc` | Astro 7 needs Node 22.23.4 or later |
| 2026-12-13 | Drafts render in dev only | Seed and work-in-progress posts never reach the live site |
| 2026-12-13 | Topics are a fixed list | A typo in a topic fails the build instead of creating a stray page |
| 2026-12-13 | Dependabot skips TypeScript major versions | `@astrojs/check` only supports TypeScript 5 and 6 |
| 2026-12-13 | markdownlint rule MD037 off | MDX comments look like emphasis to the linter |
| 2026-12-14 | Accessibility checked with axe through Playwright, not pa11y-ci | pa11y-ci reported contrast failures that axe in Chrome, HTML_CodeSniffer and the measured ratios all contradicted; one browser tool also serves the preview screenshots |
| 2026-12-14 | Quality checks report but don't block merging | Lighthouse scores vary between runs; CI stays the one required check |
| 2026-12-14 | Previews as downloadable artifacts, not a hosted preview site | No second host to run; drafts never go online |
| 2026-12-14 | Lighthouse reports kept as artifacts, not uploaded to public storage | Reports from draft builds shouldn't be public |
| 2026-12-14 | Light theme `added` green darkened to #277a4f | The old value was 3.7:1 on the page background, below 4.5:1 for text |
| 2026-12-14 | News arrives as drafts in one rolling pull request | Nothing aggregated goes live without your own summary and take |
| 2026-12-14 | Feed summaries kept only in a TODO comment | They're for reference; CI blocks publishing anything with a TODO, so copied text can't go live by accident |
| 2026-12-14 | News workflow starts CI on its own pull request | Pull requests opened with the workflow's token don't trigger other workflows, and CI is required to merge |
| 2026-12-14 | No AI-drafted summaries yet (roadmap 4.5) | Needs an API key and a labelling decision; can be added later |
| 2026-12-14 | Lab progress in localStorage only | No accounts or backend; nothing about readers leaves their browser |
| 2026-12-14 | React only for the catalog filter island | The one place with enough client state to justify it; everything else stays plain Astro |
| 2026-12-14 | Catalog files shown in full on the item page | Readers can review a script before they download it |
| 2026-12-14 | Catalog validator rejects download-and-run patterns | Readers can't review code a script fetches at run time |
| 2026-12-14 | Expressive Code options moved to ec.config.mjs | The `<Code>` component can't load options from astro.config.mjs |
| 2026-12-14 | Maintenance as a monthly issue, not a dashboard | The checklist lives where the work happens, and closing it is the record |
| 2026-12-14 | Cross-posts are summaries with a link back | Full copies compete with the original in search; Dev.to's canonical_url handles the rest |
| 2026-12-14 | Redirects in redirects.json | GitHub Pages has no server redirects; Astro writes a refresh page with a canonical link |
| 2026-12-14 | Dark theme by default, light on request | Matches the sites readers of this one already use; light stays one click away and is remembered |
| 2026-12-14 | Navy base with a periwinkle accent and one colour per product | Products are told apart at a glance; green and amber stay reserved for added and changed |
| 2026-12-14 | Cards for things to pick, rows for changelogs | Updates and news are a timeline, so they keep the diff-style rows |
| 2026-12-14 | Covers only from a post's own `cover` image | A generated cover would only repeat the title |
| 2026-12-14 | Cards without a `cover` get a generated diagram (`CoverArt.astro`) | It draws the item's own data (topics, parts, level), not its title. A real `cover` still wins |
| 2026-12-17 | Architecture diagrams from data (`<Architecture>`), with only the Azure icons they use in the repo | Microsoft's icon pack stays out of git. Icons are never changed and always labelled with the service name |

Still open: custom domain, analytics provider, newsletter provider, open contributions. Comments are built for articles and tutorials and switch on once giscus is set up.
