// Site-wide settings. Change the name and tagline here; everything else reads from this file.
export const SITE = {
  title: "Santi Arredondo",
  tagline: "Microsoft tools, tested in a real tenant.",
  description:
    "Tutorials, product updates and news on Copilot Studio, Microsoft 365 Copilot, Azure and Intune, written after trying them hands-on.",
  repo: "https://github.com/santiarredondo/santiarredondo.github.io",
  locale: "en",
};

// Comments through giscus (stored in GitHub Discussions). They stay hidden until repoId and
// categoryId are filled in. Get both from https://giscus.app after enabling Discussions on the
// repo and installing the giscus app. These IDs are public, not secrets.
export const GISCUS = {
  repo: "santiarredondo/santiarredondo.github.io",
  repoId: "",
  category: "Comments",
  categoryId: "",
};

export const NAV = [
  { href: "/articles/", label: "Articles" },
  { href: "/tutorials/", label: "Tutorials" },
  { href: "/labs/", label: "Labs" },
  { href: "/catalog/", label: "Catalog" },
  { href: "/updates/", label: "Updates" },
  { href: "/news/", label: "News" },
  { href: "/topics/", label: "Topics" },
  { href: "/about/", label: "About" },
];

export const PILLARS = [
  {
    id: "copilot-studio",
    name: "Copilot Studio",
    summary: "Building agents: knowledge, tools and MCP, orchestration, governance and ALM.",
  },
  {
    id: "m365-copilot",
    name: "Microsoft 365 Copilot",
    summary: "Copilot Chat, declarative agents and extending Copilot across Microsoft 365.",
  },
  {
    id: "azure",
    name: "Azure",
    summary: "AI Foundry, AI Search, Entra and the plumbing agents depend on.",
  },
  {
    id: "intune",
    name: "Intune",
    summary: "Autopilot, compliance, app deployment and fixing what breaks on endpoints.",
  },
  {
    id: "news",
    name: "News",
    summary: "What changed across the Microsoft stack, with a note on whether it matters.",
  },
] as const;
