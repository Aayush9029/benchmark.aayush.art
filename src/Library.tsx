import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { BENCHMARKS } from "./benchmarks/registry.ts";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function Library() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="border-b border-[var(--border)]">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5">
          <a href="/" className="text-[14.5px] font-semibold tracking-tight">
            benchmark.aayush.art
          </a>
          <a
            href="https://aayush.art"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 text-[12.5px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            aayush.art
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pb-14 pt-14 sm:pt-20">
        <section className="max-w-2xl">
          <h1 className="font-editorial text-[44px] leading-[1.02] tracking-tight sm:text-[60px]">Benchmarks</h1>
          <p className="mt-4 text-[16px] text-[var(--ink-muted)]">
            Independent evaluations of language models by Aayush Pokharel. Each benchmark has its own results.
          </p>
        </section>

        <ul className="mt-12 border-t border-[var(--border)]">
          {BENCHMARKS.map((b) => (
            <li key={b.slug} className="border-b border-[var(--border)]">
              <div className="flex flex-col gap-4 py-7 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
                <a href={`/${b.slug}/`} className="group block max-w-xl">
                  <h2 className="font-editorial text-[32px] leading-[1.05] tracking-tight sm:text-[38px]">
                    {b.name}
                  </h2>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
                    {b.summary}
                  </p>
                  <p className="font-mono-num mt-3 text-[11.5px] text-[var(--ink-muted)]">
                    {[b.medium, ...b.facts, `Updated ${formatDate(b.updatedAt)}`].join(" · ")}
                  </p>
                </a>
                <div className="flex shrink-0 items-center gap-2">
                  {b.paper && (
                    <a
                      href={`/${b.slug}/paper/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Paper
                    </a>
                  )}
                  <a
                    href={`/${b.slug}/`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-85"
                  >
                    Results
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <footer className="mt-14 text-[12.5px] text-[var(--ink-muted)]">
          <p className="font-mono-num text-[11.5px]">© {new Date().getFullYear()} Aayush Pokharel</p>
        </footer>
      </main>
    </div>
  );
}
