import type { PublicModelResult, ThinkingLevel } from "../types.ts";

export const EFFORT_LEVELS: ThinkingLevel[] = ["low", "medium", "high", "xhigh"];

export const EFFORT_ORDER: Record<ThinkingLevel, number> = {
  low: 0,
  medium: 1,
  high: 2,
  xhigh: 3,
};

const PROVIDER_SHADES: Record<string, string[]> = {
  OpenAI: ["#0E9F6E", "#047857", "#34D399"],
  Anthropic: ["#D97706", "#B45309", "#F59E0B"],
  Google: ["#2563EB", "#1D4ED8", "#60A5FA"],
  xAI: ["#27272A", "#52525B", "#71717A"],
  DeepSeek: ["#4F46E5", "#4338CA", "#818CF8"],
  Moonshot: ["#7C3AED", "#6D28D9", "#A78BFA"],
  Qwen: ["#C026D3", "#A21CAF", "#E879F9"],
  NVIDIA: ["#76B900", "#558700", "#95D126"],
  Baidu: ["#2932E1", "#1E25B8", "#5B63F0"],
  Recursive: ["#0D9488", "#0F766E", "#2DD4BF"],
  Particle: ["#E11D48", "#BE123C", "#FB7185"],
  Stealth: ["#475569", "#334155", "#94A3B8"],
  LiquidAI: ["#0284C7", "#0369A1", "#38BDF8"],
  Local: ["#EA580C", "#C2410C", "#FB923C"],
};

export function providerColor(provider: string, variant = 0): string {
  const shades = PROVIDER_SHADES[provider] ?? ["#52525B", "#3F3F46", "#A1A1AA"];
  return shades[variant % shades.length]!;
}

export function effortLabel(effort: ThinkingLevel): string {
  switch (effort) {
    case "low":
      return "Low";
    case "medium":
      return "Med";
    case "high":
      return "High";
    case "xhigh":
      return "XHigh";
  }
}

export function effortShort(effort: ThinkingLevel): string {
  switch (effort) {
    case "low":
      return "L";
    case "medium":
      return "M";
    case "high":
      return "H";
    case "xhigh":
      return "XH";
  }
}

export function formatCost(cost: number): string {
  if (cost === 0) return "Free";
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(3)}`;
}

export function formatPointsPerDollar(m: PublicModelResult): string {
  if (m.avgCostUsd === 0 || !Number.isFinite(m.scorePerDollar)) return "—";
  return Math.round(m.scorePerDollar).toLocaleString("en-US");
}

export function sortByScore(models: PublicModelResult[]): PublicModelResult[] {
  return [...models].sort((a, b) => b.score - a.score || a.stdDev - b.stdDev);
}

export function paretoFrontier(models: PublicModelResult[]): PublicModelResult[] {
  const byCost = [...models].sort((a, b) => a.avgCostUsd - b.avgCostUsd || b.score - a.score);
  const frontier: PublicModelResult[] = [];
  let best = -Infinity;
  for (const m of byCost) {
    if (m.score > best) {
      frontier.push(m);
      best = m.score;
    }
  }
  return frontier;
}
