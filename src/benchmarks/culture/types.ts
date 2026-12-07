export type ThinkingLevel = "low" | "medium" | "high" | "xhigh";

export interface PublicModelResult {
  id: string;
  name: string;
  provider: string;
  thinkingLevel: ThinkingLevel;
  runsCount: number;
  score: number;
  stdDev: number;
  minScore: number;
  maxScore: number;
  bestRunScore: number;
  avgLatencySec: number;
  avgCostUsd: number;
  scorePerDollar: number;
  weightedRecall: number;
  missedRate: number;
  missedRefs: number;
  inventedRefs: number;
  precision: number;
}

export interface PublicResults {
  benchmarkVersion: string;
  updatedAt: string;
  judgeMode: "consensus" | "mythos" | "astra" | "neon";
  evalCount: number;
  runsPerModel: number;
  models: PublicModelResult[];
}
