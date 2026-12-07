import { ModelLogo, ProviderLogo } from "../../../assets/modelIcons.tsx";
import { effortLabel, formatCost, formatPointsPerDollar } from "../lib/format.ts";
import type { PublicModelResult } from "../types.ts";

export function EffortPill({ model }: { model: PublicModelResult }) {
  return (
    <span className="font-mono-num shrink-0 rounded-[5px] border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-[1px] text-[10px] font-medium text-[var(--ink-muted)]">
      {effortLabel(model.thinkingLevel)}
    </span>
  );
}

export function ModelDetailCard({ model }: { model: PublicModelResult }) {
  const rows: Array<[string, React.ReactNode]> = [
    [
      "Provider",
      <span className="inline-flex items-center gap-1.5">
        <ProviderLogo provider={model.provider} size={12} />
        {model.provider}
      </span>,
    ],
    ["Effort", effortLabel(model.thinkingLevel)],
    ["Runs", `${model.runsCount}`],
    ["Consensus score", <span className="font-semibold">{model.score.toFixed(2)}</span>],
    ["±1σ spread", `±${model.stdDev.toFixed(2)}`],
    ["Peak run", model.bestRunScore.toFixed(2)],
    ["Missed weight", `${model.missedRate.toFixed(1)}%`],
    ["Missed refs / run", `${model.missedRefs.toFixed(1)}`],
    ["Invented / run", `${model.inventedRefs.toFixed(2)}`],
    ["Avg cost / run", formatCost(model.avgCostUsd)],
    ["Score / $", formatPointsPerDollar(model)],
  ];

  return (
    <div className="w-[232px] rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 p-3.5 shadow-[0_12px_32px_-12px_rgba(17,17,16,0.28)] backdrop-blur-sm">
      <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2.5">
        <ModelLogo modelName={model.name} size={18} />
        <span className="truncate text-[13px] font-semibold tracking-tight">{model.name}</span>
        <EffortPill model={model} />
      </div>
      <dl className="mt-2.5 space-y-1.5 text-[11.5px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <dt className="text-[var(--ink-muted)]">{label}</dt>
            <dd className="font-mono-num text-right text-[var(--ink)]">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
