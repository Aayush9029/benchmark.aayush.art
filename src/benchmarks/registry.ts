import cultureResults from "./culture/results.json";

export interface BenchmarkEntry {
  slug: string;
  name: string;
  summary: string;
  medium: string;
  updatedAt: string;
  facts: string[];
  paper?: { title: string; source: string };
}

const cultureProviders = new Set(cultureResults.models.map((m) => m.provider)).size;

export const BENCHMARKS: BenchmarkEntry[] = [
  {
    slug: "culture",
    name: "CultureBench",
    summary: "Cultural intelligence: how well language models read subtext, allusion, and layered meaning.",
    medium: "Text",
    updatedAt: cultureResults.updatedAt,
    facts: [`${cultureResults.models.length} configurations`, `${cultureProviders} providers`],
    paper: { title: "Reading between the lines", source: "papers/culture.md" },
  },
];
