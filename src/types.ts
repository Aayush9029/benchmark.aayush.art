export type ThinkingLevel = "low" | "medium" | "high" | "xhigh";

export interface PublicModelResult {
  id: string;
  name: string;
  provider: string;
  thinkingLevel: ThinkingLevel;
  score: number;
  stdDev: number;
  minScore: number;
  maxScore: number;
  bestRunScore: number;
  avgLatencySec: number;
  avgCostUsd: number;
  scorePerDollar: number;
}

export interface PublicResults {
  benchmarkVersion: string;
  updatedAt: string;
  judgeMode: "consensus" | "mythos" | "astra" | "neon";
  evalCount: number;
  runsPerModel: number;
  models: PublicModelResult[];
}
