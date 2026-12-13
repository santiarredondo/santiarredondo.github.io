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

Still open: custom domain, comments (giscus scope), newsletter provider, open contributions.
