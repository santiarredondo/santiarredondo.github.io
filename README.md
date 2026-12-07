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

## Planning

- [Build plan](microsoft-tech-hub-build-plan.md): what the site is and why
- [Implementation roadmap](IMPLEMENTATION-ROADMAP.md): milestones and tasks
- [Decisions](docs/decisions.md)

The code is MIT licensed. The articles are not, unless a post says otherwise.
