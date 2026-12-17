# Notes for AI assistants

- Astro 7 static site, deployed to GitHub Pages as a user site (no `base` path).
- Tailwind CSS 4 through `@tailwindcss/vite`. Design tokens live in `src/styles/global.css`
  (`@theme`). Use the semantic colour names (`paper`, `raised`, `sunken`, `ink`, `muted`, `rule`,
  `link`, `accent`, `on-accent`, `change`, `added`, `warn`), never raw hex values in components.
  Product colours (`--p-<pillar>`) are only for product tiles and card edges, never for meaning.
- Dark is the default theme; light is the reader's choice. Check both after visual changes.
- Cards (`Card.astro`) are for things readers browse and pick. Updates and news stay as rows.
  A post's own `cover` image is its card image; without one, `CoverArt.astro` draws a diagram
  from its data. Never put the title in a cover.
- Architecture diagrams in MDX use `<Architecture>` (`src/components/mdx/Architecture.astro`).
  Copy Azure icons in with `node scripts/azure-icons.mjs add <id>`; never commit the icon download.
  Never edit an icon, and keep the full service name as its label (Microsoft's terms).
- Site name, navigation and topic pillars are in `src/config.ts`.
- Lab rank names are `RANKS` in `src/config.ts`. The About page photo is
  `src/assets/about/portrait.jpg` (or .png, .webp); without it, initials show.
- Run `npm run ci` before you open a pull request. It must pass.
- Drafts (`draft: true`) render in `npm run dev` and in builds with `SHOW_DRAFTS=true`, never in
  the deploy build. Never set `SHOW_DRAFTS` in the deploy workflow.
- After visual changes, build with `SHOW_DRAFTS=true`, run `npx astro preview`, then
  `npm run a11y`. It must report no problems in either theme.
- This folder is on an iCloud-synced Desktop, which can create copies like `file 2.ts`. Don't
  edit or commit them.
- Writing: sentence case headings, plain verbs, prerequisites stated first, preview features
  labelled. Never include tenant IDs, domains, user names or secrets.
