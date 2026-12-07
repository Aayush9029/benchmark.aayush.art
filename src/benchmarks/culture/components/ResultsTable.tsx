import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { ModelLogo, ProviderLogo } from "../../../assets/modelIcons.tsx";
import { formatCost, formatPointsPerDollar } from "../lib/format.ts";
import type { PublicModelResult } from "../types.ts";
import { EffortPill } from "./ModelTooltip.tsx";

type SortKey =
  | "score"
  | "bestRunScore"
  | "missedRate"
  | "inventedRefs"
  | "avgCostUsd"
  | "scorePerDollar";

const DEFAULT_DESC: Record<SortKey, boolean> = {
  score: true,
  bestRunScore: true,
  missedRate: false,
  inventedRefs: false,
  avgCostUsd: false,
  scorePerDollar: true,
};

export function ResultsTable({ models }: { models: PublicModelResult[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDesc, setSortDesc] = useState(true);

  const rankById = useMemo(() => {
    const ranked = [...models].sort((a, b) => b.score - a.score || a.stdDev - b.stdDev);
    return new Map(ranked.map((m, i) => [m.id, i + 1]));
  }, [models]);

  const rows = useMemo(
    () =>
      [...models].sort((a, b) => {
        const diff = a[sortKey] - b[sortKey];
        return (sortDesc ? -diff : diff) || b.score - a.score;
      }),
    [models, sortKey, sortDesc]
  );

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDesc((d) => !d);
    } else {
      setSortKey(key);
      setSortDesc(DEFAULT_DESC[key]);
    }
  };

  const header = (key: SortKey, label: string) => (
    <th className="px-4 py-3 text-right" aria-sort={sortKey === key ? (sortDesc ? "descending" : "ascending") : "none"}>
      <button
        type="button"
        onClick={() => handleSort(key)}
        className={`inline-flex items-center gap-1 uppercase transition-colors hover:text-[var(--ink)] ${
          sortKey === key ? "text-[var(--ink)]" : ""
        }`}
      >
        {label}
        {sortKey !== key ? (
          <ArrowUpDown className="h-3 w-3 opacity-50" />
        ) : sortDesc ? (
          <ArrowDown className="h-3 w-3" />
        ) : (
          <ArrowUp className="h-3 w-3" />
        )}
      </button>
    </th>
  );

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-baseline justify-between border-b border-[var(--border)] px-5 py-3.5">
        <h2 className="text-[14px] font-semibold tracking-tight">All configurations</h2>
        <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">{models.length} shown</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-[10.5px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              <th className="w-12 px-4 py-3">#</th>
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3">Provider</th>
              {header("score", "Score")}
              {header("bestRunScore", "Peak Run")}
              {header("missedRate", "Missed")}
              {header("inventedRefs", "Invented")}
              {header("avgCostUsd", "Cost / Run")}
              {header("scorePerDollar", "Pts / $")}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {rows.map((m) => (
              <tr key={m.id} className="transition-colors hover:bg-[var(--surface-subtle)]/50">
                <td className="font-mono-num px-4 py-3 text-[12px] text-[var(--ink-muted)]">{rankById.get(m.id)}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="inline-flex items-center gap-2">
                    <ModelLogo modelName={m.name} size={16} />
                    <span className="font-medium">{m.name}</span>
                    <EffortPill model={m} />
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--ink-muted)]">
                    <ProviderLogo provider={m.provider} size={13} />
                    {m.provider}
                  </span>
                </td>
                <td className="font-mono-num px-4 py-3 text-right">
                  <span className="font-semibold">{m.score.toFixed(2)}</span>
                  <span className="ml-1.5 text-[11px] text-[var(--ink-muted)]">±{m.stdDev.toFixed(2)}</span>
                </td>
                <td className="font-mono-num px-4 py-3 text-right">{m.bestRunScore.toFixed(2)}</td>
                <td className="font-mono-num px-4 py-3 text-right text-[var(--ink-muted)]">
                  {m.missedRate.toFixed(1)}%
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-[var(--ink-muted)]">
                  {m.inventedRefs.toFixed(2)}
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-[var(--ink-muted)]">
                  {formatCost(m.avgCostUsd)}
                </td>
                <td className="font-mono-num px-4 py-3 text-right text-[var(--ink-muted)]">
                  {formatPointsPerDollar(m)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
