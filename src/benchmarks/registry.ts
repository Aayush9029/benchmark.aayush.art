import cultureResults from "./culture/results.json";

export interface BenchmarkEntry {
  slug: string;
  name: string;
  summary: string;
  medium: string;
  updatedAt: string;
  facts: string[];
  image: { src: string; alt: string };
  paper?: { title: string; source: string };
}

const cultureProviders = new Set(cultureResults.models.map((m) => m.provider)).size;

export const BENCHMARKS: BenchmarkEntry[] = [
  {
    slug: "culture",
    name: "CultureBench",
    summary: "How well language models read subtext, allusion, and layered meaning.",
    medium: "Text",
    updatedAt: cultureResults.updatedAt,
    facts: [`${cultureResults.models.length} configurations`, `${cultureProviders} providers`],
    image: { src: "/culture/card.webp", alt: "CultureBench set as a mosaic sign on a tiled subway station wall" },
    paper: { title: "Reading between the lines", source: "papers/culture.md" },
  },
];
