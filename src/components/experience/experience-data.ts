export type MilestoneKind = "education" | "work";

export type Branch = {
  /** key under `Experience.items.<milestone>.branches` */
  id: string;
  /** has a `detail` line */
  detail?: boolean;
  /** has a `metric` chip */
  metric?: boolean;
};

export type Milestone = {
  /** key under `Experience.items` */
  id: "puc" | "efg" | "freelance" | "sefaz" | "cnpq" | "memora" | "sinka" | "postgrad" | "kpit";
  /** start year shown on the trunk */
  year: string;
  kind: MilestoneKind;
  /** still ongoing: shows the "Now" status */
  current?: boolean;
  branches: readonly Branch[];
};

/** Chronological by start date. Dates and titles come from Pedro's résumé/LinkedIn. */
export const MILESTONES: readonly Milestone[] = [
  {
    id: "puc",
    year: "2020",
    kind: "education",
    branches: [{ id: "research" }, { id: "monitorFund" }, { id: "monitorLab" }],
  },
  {
    id: "efg",
    year: "2022",
    kind: "education",
    branches: [
      { id: "barber", detail: true },
      { id: "artvidros", detail: true },
    ],
  },
  {
    id: "freelance",
    year: "2022",
    kind: "work",
    branches: [
      { id: "saas", detail: true },
      { id: "ecommerce", detail: true, metric: true },
      { id: "catalog", detail: true },
    ],
  },
  {
    id: "sefaz",
    year: "2023",
    kind: "work",
    branches: [
      { id: "dashboards", detail: true },
      { id: "desktop", detail: true },
      { id: "platform", detail: true },
    ],
  },
  {
    id: "cnpq",
    year: "2023",
    kind: "work",
    branches: [
      { id: "lead", detail: true },
      { id: "apis", detail: true },
      { id: "data", detail: true },
    ],
  },
  {
    id: "memora",
    year: "2024",
    kind: "work",
    branches: [
      { id: "notify", detail: true },
      { id: "docs", detail: true },
      { id: "apps", detail: true },
    ],
  },
  {
    id: "sinka",
    year: "2025",
    kind: "work",
    branches: [
      { id: "requests", detail: true, metric: true },
      { id: "sap", detail: true },
      { id: "workflow", detail: true },
    ],
  },
  {
    id: "postgrad",
    year: "2026",
    kind: "education",
    current: true,
    branches: [
      { id: "whatsapp" },
      { id: "langgraph" },
      { id: "rag" },
      { id: "medical" },
      { id: "mcp" },
      { id: "localLlm" },
    ],
  },
  {
    id: "kpit",
    year: "2026",
    kind: "work",
    current: true,
    branches: [
      { id: "ai", detail: true },
      { id: "perf", detail: true, metric: true },
      { id: "designSystem", detail: true },
      { id: "refactor", detail: true },
      { id: "boilerplate", detail: true },
    ],
  },
];
