import { ArrowUpRight, FileText } from "lucide-react";
import { BENCHMARKS } from "./benchmarks/registry.ts";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function Library() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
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

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:py-14">
        <ul className="flex flex-col gap-4">
          {BENCHMARKS.map((b) => (
            <li
              key={b.slug}
              className="group relative flex flex-col-reverse gap-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[rgba(17,17,16,0.22)] hover:shadow-[0_14px_36px_-18px_rgba(17,17,16,0.35)] active:translate-y-0 active:scale-[0.995] p-3 sm:flex-row-reverse sm:items-stretch sm:gap-6"
            >
              <div className="flex flex-1 flex-col justify-between gap-8 p-3 sm:p-4">
                <div>
                  <h2 className="font-editorial text-[34px] leading-[1.05] tracking-tight sm:text-[40px]">
                    <a href={`/${b.slug}/`} className="after:absolute after:inset-0 after:content-['']">
                      {b.name}
                    </a>
                  </h2>
                  <p className="mt-2.5 max-w-sm text-[14.5px] leading-relaxed text-[var(--ink-muted)]">{b.summary}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono-num text-[11.5px] text-[var(--ink-muted)]">
                    {[b.medium, ...b.facts, formatDate(b.updatedAt)].join(" · ")}
                  </p>
                  {b.paper && (
                    <a
                      href={`/${b.slug}/paper/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1 text-[12px] font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Paper
                    </a>
                  )}
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl outline outline-1 -outline-offset-1 outline-[rgba(17,17,16,0.08)] sm:w-[48%] sm:shrink-0">
                <img
                  src={b.image.src}
                  alt={b.image.alt}
                  width={960}
                  height={504}
                  decoding="async"
                  className="aspect-[1200/630] h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </li>
          ))}
        </ul>
      </main>

      <footer className="mx-auto w-full max-w-4xl px-5 pb-8">
        <p className="font-mono-num border-t border-[var(--border)] pt-6 text-[11.5px] text-[var(--ink-muted)]">
          © {new Date().getFullYear()} Aayush Pokharel
        </p>
      </footer>
    </div>
  );
}
