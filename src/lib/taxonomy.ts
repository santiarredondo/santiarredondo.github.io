// Single source of truth for pillars, topics and other controlled vocabularies.
// Content schemas import these lists, so a typo in front matter fails the build.

export const PILLAR_IDS = ["copilot-studio", "m365-copilot", "azure", "intune", "news"] as const;
export type PillarId = (typeof PILLAR_IDS)[number];

export const PILLAR_NAMES: Record<PillarId, string> = {
  "copilot-studio": "Copilot Studio",
  "m365-copilot": "Microsoft 365 Copilot",
  azure: "Azure",
  intune: "Intune",
  news: "News",
};

// Topics are a controlled list. Add a new one here before you use it in a post.
export const TOPICS = {
  agents: { label: "Agents", pillar: "copilot-studio" },
  knowledge: { label: "Knowledge sources", pillar: "copilot-studio" },
  "tools-and-mcp": { label: "Tools and MCP", pillar: "copilot-studio" },
  orchestration: { label: "Orchestration", pillar: "copilot-studio" },
  governance: { label: "Governance", pillar: "copilot-studio" },
  alm: { label: "ALM and environments", pillar: "copilot-studio" },
  analytics: { label: "Analytics", pillar: "copilot-studio" },
  "copilot-chat": { label: "Copilot Chat", pillar: "m365-copilot" },
  "declarative-agents": { label: "Declarative agents", pillar: "m365-copilot" },
  extensibility: { label: "Extensibility", pillar: "m365-copilot" },
  adoption: { label: "Adoption", pillar: "m365-copilot" },
  "ai-foundry": { label: "AI Foundry", pillar: "azure" },
  "ai-search": { label: "AI Search", pillar: "azure" },
  entra: { label: "Entra ID", pillar: "azure" },
  monitoring: { label: "Monitoring", pillar: "azure" },
  networking: { label: "Networking", pillar: "azure" },
  autopilot: { label: "Autopilot", pillar: "intune" },
  compliance: { label: "Compliance", pillar: "intune" },
  "app-deployment": { label: "App deployment", pillar: "intune" },
  "security-baselines": { label: "Security baselines", pillar: "intune" },
  troubleshooting: { label: "Troubleshooting", pillar: "intune" },
  licensing: { label: "Licensing", pillar: "news" },
  security: { label: "Security", pillar: "news" },
  "site-notes": { label: "About this site", pillar: "news" },
} as const satisfies Record<string, { label: string; pillar: PillarId }>;

export type TopicId = keyof typeof TOPICS;
export const TOPIC_IDS = Object.keys(TOPICS) as [TopicId, ...TopicId[]];

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;
export const UPDATE_STATUSES = ["announced", "preview", "ga", "retiring", "retired"] as const;

export const STATUS_LABELS: Record<(typeof UPDATE_STATUSES)[number], string> = {
  announced: "Announced",
  preview: "Preview",
  ga: "Generally available",
  retiring: "Retiring",
  retired: "Retired",
};

// Tutorials whose steps were last run longer ago than this get an amber "re-check" badge.
export const STALE_AFTER_DAYS = 90;
