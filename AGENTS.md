# Notes for AI assistants

- Astro 7 static site, deployed to GitHub Pages as a user site (no `base` path).
- Tailwind CSS 4 through `@tailwindcss/vite`. Design tokens live in `src/styles/global.css`
  (`@theme`). Use the semantic colour names (`paper`, `ink`, `muted`, `rule`, `link`, `change`,
  `added`, `warn`), never raw hex values in components.
- Site name, navigation and topic pillars are in `src/config.ts`.
- Run `npm run ci` before you open a pull request. It must pass.
- Writing: sentence case headings, plain verbs, prerequisites stated first, preview features
  labelled. Never include tenant IDs, domains, user names or secrets.
