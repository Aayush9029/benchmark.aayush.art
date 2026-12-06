import { useMemo, useState } from "react";
import { ArrowUpDown, BarChart3, Layers, ScatterChart, ShieldCheck } from "lucide-react";
import rawResults from "./data/results.json";
import type { PublicModelResult, PublicResults, ThinkingLevel } from "./types.ts";

const data = rawResults as PublicResults;

type ViewTab = "leaderboard" | "effort" | "frontier";
type SortKey = "score" | "stdDev" | "bestRunScore" | "avgCostUsd" | "avgLatencySec";

const PROVIDER_COLORS: Record<string, string> = {
  OpenAI: "#0E9F6E",
  Anthropic: "#D97706",
  Google: "#2563EB",
  xAI: "#18181B",
  DeepSeek: "#4F46E5",
  Moonshot: "#7C3AED",
  Qwen: "#0D9488",
};

function providerColor(provider: string): string {
  return PROVIDER_COLORS[provider] ?? "#52525B";
}

function effortLabel(effort: ThinkingLevel): string {
  if (effort === "low") return "Low";
  if (effort === "medium") return "Med";
  return "High";
}

function formatModelDisplay(m: PublicModelResult): string {
  return `${m.name}`;
}

export default function App() {
  const [view, setView] = useState<ViewTab>("leaderboard");
  const [providerFilter, setProviderFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDesc, setSortDesc] = useState<boolean>(true);
  const [hoveredScatter, setHoveredScatter] = useState<PublicModelResult | null>(null);

  const providers = useMemo(
    () => ["All", ...Array.from(new Set(data.models.map((m) => m.provider)))],
    []
  );

  const filteredModels = useMemo(() => {
    const base =
      providerFilter === "All"
        ? data.models
        : data.models.filter((m) => m.provider === providerFilter);
    return [...base].sort((a, b) => b.score - a.score || a.stdDev - b.stdDev);
  }, [providerFilter]);

  const tableModels = useMemo(() => {
    return [...filteredModels].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortDesc ? -diff : diff;
    });
  }, [filteredModels, sortKey, sortDesc]);

  const topByScore = useMemo(
    () => [...data.models].sort((a, b) => b.score - a.score)[0],
    []
  );
  const bestSingleRun = useMemo(
    () => [...data.models].sort((a, b) => b.bestRunScore - a.bestRunScore)[0],
    []
  );
  const bestValue = useMemo(
    () => [...data.models].sort((a, b) => b.scorePerDollar - a.scorePerDollar)[0],
    []
  );
  const mostConsistent = useMemo(
    () => [...data.models].filter((m) => m.score > 0).sort((a, b) => a.stdDev - b.stdDev)[0],
    []
  );

  // Models that have multiple thinking levels for the Effort Scaling view
  const effortGroups = useMemo(() => {
    const map = new Map<string, PublicModelResult[]>();
    for (const m of data.models) {
      const list = map.get(m.name) ?? [];
      list.push(m);
      map.set(m.name, list);
    }
    const order: Record<ThinkingLevel, number> = { low: 0, medium: 1, high: 2 };
    return [...map.entries()]
      .filter(([, list]) => list.length > 1)
      .map(([name, list]) => ({
        name,
        provider: list[0]!.provider,
        entries: [...list].sort(
          (a, b) => order[a.thinkingLevel] - order[b.thinkingLevel]
        ),
      }));
  }, []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(key === "score" || key === "bestRunScore");
    }
  };

  const formattedDate = useMemo(() => {
    try {
      return new Date(data.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return data.updatedAt;
    }
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Top Navigation */}
      <header className="border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)]" />
            <span className="text-[14px] font-semibold tracking-tight">CultureBench</span>
            <span className="hidden text-[12px] text-[var(--ink-muted)] sm:inline">
              benchmark.aayush.art
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono-num hidden rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] text-[var(--ink-muted)] sm:inline-flex">
              {data.benchmarkVersion} · {data.models.length} configs · {data.runsPerModel}× offline
            </span>
            <a
              href="/results.json"
              className="font-mono-num text-[12px] text-[var(--ink-muted)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--ink)]"
            >
              results.json
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12">
        {/* Hero */}
        <section className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Private Rolling Eval · Closed-Book Offline · {formattedDate}
          </div>
          <h1 className="font-editorial text-[44px] leading-[1.03] tracking-tight sm:text-[54px]">
            Measuring cultural fluency, subtext, and lived context.
          </h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[var(--ink-muted)]">
            A benchmark for cultural intelligence built for New York, not San Francisco.
            Evaluated completely offline across {data.runsPerModel} independent zero-history
            runs per configuration and scored by a blind multi-judge panel.
          </p>
        </section>

        {/* KPI Strip */}
        <section className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Rolling Leader
            </p>
            <p className="font-mono-num mt-1.5 text-[24px] font-semibold tracking-tight">
              {topByScore ? topByScore.score.toFixed(1) : "—"}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-[var(--ink-muted)]">
              {topByScore ? `${topByScore.name} (${effortLabel(topByScore.thinkingLevel)})` : "—"}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Peak Single Run
            </p>
            <p className="font-mono-num mt-1.5 text-[24px] font-semibold tracking-tight">
              {bestSingleRun ? bestSingleRun.bestRunScore.toFixed(1) : "—"}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-[var(--ink-muted)]">
              {bestSingleRun
                ? `${bestSingleRun.name} (${effortLabel(bestSingleRun.thinkingLevel)})`
                : "—"}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Best Value (Pts/$)
            </p>
            <p className="font-mono-num mt-1.5 text-[24px] font-semibold tracking-tight">
              {bestValue ? Math.round(bestValue.scorePerDollar).toLocaleString() : "—"}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-[var(--ink-muted)]">
              {bestValue ? `${bestValue.name} (${effortLabel(bestValue.thinkingLevel)})` : "—"}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Lowest Variance
            </p>
            <p className="font-mono-num mt-1.5 text-[24px] font-semibold tracking-tight">
              ±{mostConsistent ? mostConsistent.stdDev.toFixed(2) : "—"}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-[var(--ink-muted)]">
              {mostConsistent
                ? `${mostConsistent.name} (${effortLabel(mostConsistent.thinkingLevel)})`
                : "—"}
            </p>
          </div>
        </section>

        {/* Controls */}
        <section className="mt-9 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
            <button
              type="button"
              onClick={() => setView("leaderboard")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                view === "leaderboard"
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" /> Leaderboard
            </button>
            <button
              type="button"
              onClick={() => setView("effort")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                view === "effort"
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" /> Thinking Effort
            </button>
            <button
              type="button"
              onClick={() => setView("frontier")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                view === "frontier"
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              <ScatterChart className="h-3.5 w-3.5" /> Score vs. Cost
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {providers.map((prov) => (
              <button
                key={prov}
                type="button"
                onClick={() => setProviderFilter(prov)}
                className={`rounded-full border px-2.5 py-1 text-[11.5px] transition-colors ${
                  providerFilter === prov
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {prov}
              </button>
            ))}
          </div>
        </section>

        {/* Primary Chart Card */}
        <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          {view === "leaderboard" && (
            <div>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold tracking-tight">
                    Rolling Average Culture Score
                  </h2>
                  <p className="text-[12px] text-[var(--ink-muted)]">
                    Mean of {data.runsPerModel} closed-book runs (bars) with ±1σ band and peak run diamond
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2 w-4 rounded-sm bg-[var(--ink)]" /> Mean
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rotate-45 border border-[var(--ink)] bg-[var(--surface)]" />{" "}
                    Best Run
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {filteredModels.map((m, idx) => {
                  const color = providerColor(m.provider);
                  const lowClamped = Math.max(0, m.score - m.stdDev);
                  const highClamped = Math.min(100, m.score + m.stdDev);

                  return (
                    <div
                      key={m.id}
                      className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[240px_1fr_92px]"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="font-mono-num w-5 shrink-0 text-[11px] text-[var(--ink-muted)]">
                          {idx + 1}
                        </span>
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="truncate text-[13px] font-medium">
                          {formatModelDisplay(m)}
                        </span>
                        <span className="font-mono-num shrink-0 rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] uppercase text-[var(--ink-muted)]">
                          {effortLabel(m.thinkingLevel)}
                        </span>
                      </div>

                      <div className="relative h-6 rounded-md bg-[var(--surface-subtle)]">
                        {/* Grid lines */}
                        {[25, 50, 75].map((tick) => (
                          <div
                            key={tick}
                            className="absolute inset-y-0 border-l border-dashed border-[var(--border)]"
                            style={{ left: `${tick}%` }}
                          />
                        ))}
                        {/* Mean bar */}
                        <div
                          className="absolute inset-y-1 left-0 rounded-[4px] transition-all"
                          style={{
                            width: `${Math.max(1, Math.min(100, m.score))}%`,
                            backgroundColor: color,
                            opacity: 0.88,
                          }}
                        />
                        {/* ±1σ whisker */}
                        <div
                          className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-[var(--ink)]/55"
                          style={{
                            left: `${lowClamped}%`,
                            width: `${Math.max(0.4, highClamped - lowClamped)}%`,
                          }}
                        />
                        {/* Best run diamond */}
                        <div
                          title={`Best run: ${m.bestRunScore.toFixed(1)}`}
                          className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-[1.5px] border-[var(--ink)] bg-[var(--surface)]"
                          style={{ left: `${Math.min(99.5, m.bestRunScore)}%` }}
                        />
                      </div>

                      <div className="font-mono-num flex items-baseline justify-end gap-1 text-right text-[12.5px]">
                        <span className="font-semibold">{m.score.toFixed(1)}</span>
                        <span className="text-[10.5px] text-[var(--ink-muted)]">
                          ±{m.stdDev.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === "effort" && (
            <div>
              <div className="mb-5">
                <h2 className="text-[15px] font-semibold tracking-tight">
                  Reasoning Effort Scaling
                </h2>
                <p className="text-[12px] text-[var(--ink-muted)]">
                  How test-time thinking budget impacts cultural fluency within the same model family
                </p>
              </div>

              {effortGroups.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-[var(--ink-muted)]">
                  No multi-effort configurations available.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {effortGroups.map((group) => {
                    const color = providerColor(group.provider);
                    return (
                      <div
                        key={group.name}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <span className="text-[13.5px] font-semibold">{group.name}</span>
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        </div>
                        <div className="space-y-2.5">
                          {group.entries.map((e) => (
                            <div key={e.id}>
                              <div className="mb-1 flex items-center justify-between text-[12px]">
                                <span className="uppercase text-[var(--ink-muted)]">
                                  {effortLabel(e.thinkingLevel)}
                                </span>
                                <span className="font-mono-num font-medium">
                                  {e.score.toFixed(1)}{" "}
                                  <span className="text-[10.5px] text-[var(--ink-muted)]">
                                    (peak {e.bestRunScore.toFixed(1)})
                                  </span>
                                </span>
                              </div>
                              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.min(100, e.score)}%`,
                                    backgroundColor: color,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {view === "frontier" && (
            <CostFrontierChart
              models={filteredModels}
              hovered={hoveredScatter}
              onHover={setHoveredScatter}
            />
          )}
        </section>

        {/* Detailed Sortable Table */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Effort</th>
                  <SortableHeader
                    label="Avg Score"
                    active={sortKey === "score"}
                    onClick={() => handleSort("score")}
                  />
                  <SortableHeader
                    label="±σ"
                    active={sortKey === "stdDev"}
                    onClick={() => handleSort("stdDev")}
                  />
                  <SortableHeader
                    label="Best Run"
                    active={sortKey === "bestRunScore"}
                    onClick={() => handleSort("bestRunScore")}
                  />
                  <SortableHeader
                    label="Avg Cost"
                    active={sortKey === "avgCostUsd"}
                    onClick={() => handleSort("avgCostUsd")}
                  />
                  <SortableHeader
                    label="Latency"
                    active={sortKey === "avgLatencySec"}
                    onClick={() => handleSort("avgLatencySec")}
                  />
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {tableModels.map((m, idx) => (
                  <tr
                    key={m.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/55"
                  >
                    <td className="font-mono-num px-4 py-3 text-[12px] text-[var(--ink-muted)]">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-medium">{m.name}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: providerColor(m.provider) }}
                        />
                        {m.provider}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono-num rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[11px] uppercase text-[var(--ink-muted)]">
                        {effortLabel(m.thinkingLevel)}
                      </span>
                    </td>
                    <td className="font-mono-num px-4 py-3 font-semibold">
                      {m.score.toFixed(2)}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-[var(--ink-muted)]">
                      ±{m.stdDev.toFixed(2)}
                    </td>
                    <td className="font-mono-num px-4 py-3">{m.bestRunScore.toFixed(2)}</td>
                    <td className="font-mono-num px-4 py-3 text-[var(--ink-muted)]">
                      ${m.avgCostUsd.toFixed(4)}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-[var(--ink-muted)]">
                      {m.avgLatencySec.toFixed(1)}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Methodology Footer */}
        <footer className="mt-10 grid gap-6 border-t border-[var(--border)] pt-8 text-[12.5px] leading-relaxed text-[var(--ink-muted)] sm:grid-cols-3">
          <div>
            <p className="font-medium text-[var(--ink)]">Anti-Contamination</p>
            <p className="mt-1">
              Test prompts, reference cases, and grading signals stay strictly private so
              future training runs cannot memorize the benchmark.
            </p>
          </div>
          <div>
            <p className="font-medium text-[var(--ink)]">Closed-Book Protocol</p>
            <p className="mt-1">
              Models run offline with zero web search, zero external tools, and no prior
              conversation state across {data.runsPerModel} independent trials.
            </p>
          </div>
          <div>
            <p className="font-medium text-[var(--ink)]">Blind Multi-Judge Audit</p>
            <p className="mt-1">
              Submissions are anonymized before grading by a 3-judge frontier panel, with
              novel catches independently verified against primary sources.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

function SortableHeader({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <th className="px-4 py-3">
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 uppercase transition-colors hover:text-[var(--ink)] ${
          active ? "text-[var(--ink)]" : ""
        }`}
      >
        {label}
        <ArrowUpDown className="h-3 w-3" />
      </button>
    </th>
  );
}

function CostFrontierChart({
  models,
  hovered,
  onHover,
}: {
  models: PublicModelResult[];
  hovered: PublicModelResult | null;
  onHover: (m: PublicModelResult | null) => void;
}) {
  const maxCost = Math.max(0.05, ...models.map((m) => m.avgCostUsd)) * 1.12;
  const scores = models.map((m) => m.score);
  const minScore = Math.max(0, Math.floor((Math.min(...scores, 20) - 8) / 5) * 5);
  const maxScore = 100;

  const width = 760;
  const height = 320;
  const padL = 48;
  const padR = 24;
  const padT = 20;
  const padB = 38;

  const toX = (cost: number) =>
    padL + (cost / maxCost) * (width - padL - padR);
  const toY = (score: number) =>
    height - padB - ((score - minScore) / Math.max(1, maxScore - minScore)) * (height - padT - padB);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight">
            Score vs. Average Cost per Run
          </h2>
          <p className="text-[12px] text-[var(--ink-muted)]">
            Upper-left models deliver stronger cultural accuracy per dollar spent
          </p>
        </div>
        {hovered && (
          <div className="font-mono-num rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-[11.5px]">
            {hovered.name} ({effortLabel(hovered.thinkingLevel)}) · {hovered.score.toFixed(1)} pts · $
            {hovered.avgCostUsd.toFixed(4)} · {hovered.avgLatencySec.toFixed(1)}s
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label="Score versus cost scatter plot"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const scoreTick = minScore + t * (maxScore - minScore);
          const y = toY(scoreTick);
          return (
            <g key={t}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="rgba(17,17,16,0.08)"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[var(--ink-muted)] text-[10px]"
              >
                {Math.round(scoreTick)}
              </text>
            </g>
          );
        })}

        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const costTick = t * maxCost;
          const x = toX(costTick);
          return (
            <g key={t}>
              <line
                x1={x}
                x2={x}
                y1={padT}
                y2={height - padB}
                stroke="rgba(17,17,16,0.06)"
              />
              <text
                x={x}
                y={height - 12}
                textAnchor="middle"
                className="fill-[var(--ink-muted)] text-[10px]"
              >
                ${costTick.toFixed(3)}
              </text>
            </g>
          );
        })}

        {models.map((m) => {
          const cx = toX(m.avgCostUsd);
          const cy = toY(m.score);
          const color = providerColor(m.provider);
          const isHov = hovered?.id === m.id;
          return (
            <g
              key={m.id}
              onMouseEnter={() => onHover(m)}
              onMouseLeave={() => onHover(null)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={isHov ? 8 : 6}
                fill={color}
                fillOpacity={0.85}
                stroke="#ffffff"
                strokeWidth={1.5}
              />
              <text
                x={cx + 9}
                y={cy + 3}
                className="fill-[var(--ink)] text-[10px] font-medium"
              >
                {m.name} ({effortLabel(m.thinkingLevel)})
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
