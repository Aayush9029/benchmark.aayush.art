import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BarChart3, FileText, Layers, ScatterChart } from "lucide-react";
import paperMarkdown from "../PAPER.md?raw";
import { CultureBenchMark } from "./assets/brandIcons.ts";
import { ProviderLogo } from "./assets/modelIcons.tsx";
import { EffortChart } from "./components/EffortChart.tsx";
import { FrontierChart } from "./components/FrontierChart.tsx";
import { LeaderboardChart } from "./components/LeaderboardChart.tsx";
import { PaperModal } from "./components/PaperModal.tsx";
import { ResultsTable } from "./components/ResultsTable.tsx";
import rawResults from "./data/results.json";
import { EFFORT_LEVELS, effortLabel, sortByScore } from "./lib/format.ts";
import type { PublicResults, ThinkingLevel } from "./types.ts";

const data = rawResults as PublicResults;

type ViewTab = "leaderboard" | "effort" | "frontier";
type EffortFilter = ThinkingLevel | "all";

const TABS: Array<{ id: ViewTab; label: string; icon: typeof BarChart3 }> = [
  { id: "leaderboard", label: "Leaderboard", icon: BarChart3 },
  { id: "effort", label: "Thinking Effort", icon: Layers },
  { id: "frontier", label: "Score vs. Cost", icon: ScatterChart },
];

export default function App() {
  const [view, setView] = useState<ViewTab>("leaderboard");
  const [providerFilter, setProviderFilter] = useState("All");
  const [effortFilter, setEffortFilter] = useState<EffortFilter>("all");
  const [paperOpen, setPaperOpen] = useState(false);

  useEffect(() => {
    if (!paperOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaperOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [paperOpen]);

  const providers = useMemo(() => Array.from(new Set(data.models.map((m) => m.provider))), []);

  const providerModels = useMemo(
    () =>
      sortByScore(
        providerFilter === "All" ? data.models : data.models.filter((m) => m.provider === providerFilter)
      ),
    [providerFilter]
  );

  const visibleModels = useMemo(
    () =>
      effortFilter === "all"
        ? providerModels
        : providerModels.filter((m) => m.thinkingLevel === effortFilter),
    [providerModels, effortFilter]
  );

  const effortCounts = useMemo(() => {
    const counts = new Map<ThinkingLevel, number>();
    for (const m of providerModels) counts.set(m.thinkingLevel, (counts.get(m.thinkingLevel) ?? 0) + 1);
    return counts;
  }, [providerModels]);

  const updated = useMemo(() => {
    const d = new Date(data.updatedAt);
    return Number.isNaN(d.getTime())
      ? data.updatedAt
      : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <a href="/" className="flex items-center gap-2.5">
            <CultureBenchMark size={24} className="text-[var(--ink)]" />
            <span className="text-[14.5px] font-semibold tracking-tight">CultureBench</span>
            <span className="hidden text-[12px] text-[var(--ink-muted)] sm:inline">benchmark.aayush.art</span>
          </a>
          <button
            type="button"
            onClick={() => setPaperOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
          >
            <FileText className="h-3.5 w-3.5" />
            Paper
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-14 pt-14 sm:pt-20">
        <section className="max-w-3xl">
          <h1 className="font-editorial text-[44px] leading-[1.02] tracking-tight sm:text-[60px]">
            Measuring cultural fluency, subtext, and lived context.
          </h1>
          <p className="mt-4 text-[16px] text-[var(--ink-muted)]">A benchmark for cultural intelligence.</p>
        </section>

        <nav className="-mx-5 mt-12 flex gap-1 overflow-x-auto border-b border-[var(--border)] px-5 sm:mx-0 sm:px-0" aria-label="Views">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-current={active ? "page" : undefined}
                className={`relative -mb-px inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 pb-3 pt-1 text-[13px] font-medium transition-colors ${
                  active ? "text-[var(--ink)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                <span
                  className={`absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[var(--ink)] transition-opacity duration-200 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <section className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by provider">
            {["All", ...providers].map((prov) => {
              const active = providerFilter === prov;
              return (
                <button
                  key={prov}
                  type="button"
                  onClick={() => {
                    setProviderFilter(prov);
                    if (
                      effortFilter !== "all" &&
                      !data.models.some(
                        (m) => (prov === "All" || m.provider === prov) && m.thinkingLevel === effortFilter
                      )
                    ) {
                      setEffortFilter("all");
                    }
                  }}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors ${
                    active
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {prov !== "All" && (
                    <span className={active ? "rounded-full bg-[var(--surface)] p-[1.5px] text-[var(--ink)]" : ""}>
                      <ProviderLogo provider={prov} size={13} />
                    </span>
                  )}
                  {prov}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5"
            role="group"
            aria-label="Filter by thinking effort"
          >
            <span className="px-2 text-[10.5px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
              Effort
            </span>
            {(["all", ...EFFORT_LEVELS] as EffortFilter[]).map((lvl) => {
              const active = effortFilter === lvl;
              const empty = lvl !== "all" && !effortCounts.get(lvl);
              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={empty}
                  onClick={() => setEffortFilter(lvl)}
                  aria-pressed={active}
                  className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                    active
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "text-[var(--ink-muted)] enabled:hover:text-[var(--ink)]"
                  }`}
                >
                  {lvl === "all" ? "All" : effortLabel(lvl)}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
          {view === "leaderboard" && (
            <LeaderboardChart
              models={visibleModels}
              runsPerModel={data.runsPerModel}
              animationKey={`${providerFilter}-${effortFilter}`}
            />
          )}
          {view === "effort" && <EffortChart models={providerModels} effortFilter={effortFilter} />}
          {view === "frontier" && <FrontierChart key={`${providerFilter}-${effortFilter}`} models={visibleModels} />}
        </section>

        <ResultsTable models={visibleModels} />

        <footer className="mt-14 flex flex-col gap-4 border-t border-[var(--border)] pt-6 text-[12.5px] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => setPaperOpen(true)}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:decoration-[var(--ink)]"
            >
              <FileText className="h-3.5 w-3.5" />
              Paper
            </button>
            <FooterLink href="https://github.com/Aayush9029" label="GitHub" />
            <FooterLink href="https://aayush.art" label="aayush.art" />
          </div>
          <p className="font-mono-num text-[11.5px]">
            Updated {updated} · © {new Date().getFullYear()} Aayush Pokharel
          </p>
        </footer>
      </main>

      <PaperModal open={paperOpen} markdown={paperMarkdown} onClose={() => setPaperOpen(false)} />
    </div>
  );
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-0.5 transition-colors hover:text-[var(--ink)]"
    >
      {label}
      <ArrowUpRight className="h-3 w-3" />
    </a>
  );
}
