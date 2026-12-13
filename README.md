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

## Planning

- [Build plan](microsoft-tech-hub-build-plan.md): what the site is and why
- [Implementation roadmap](IMPLEMENTATION-ROADMAP.md): milestones and tasks
- [Decisions](docs/decisions.md)

The code is MIT licensed. The articles are not, unless a post says otherwise.
