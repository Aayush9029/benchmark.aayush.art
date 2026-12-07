import { useState } from "react";
import { ModelLogo } from "../assets/modelIcons.tsx";
import { effortShort, providerColor } from "../lib/format.ts";
import type { PublicModelResult } from "../types.ts";
import { ModelDetailCard } from "./ModelTooltip.tsx";

const Y_TICKS = [0, 20, 40, 60, 80, 100];
const COLUMN_MIN_WIDTH = 46;
const Y_GUTTER = 40;
const LABEL_LEAD = 48;
const HEADROOM = 34;

export function LeaderboardChart({
  models,
  animationKey,
  runsPerModel,
}: {
  models: PublicModelResult[];
  animationKey: string;
  runsPerModel: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const providers = Array.from(new Set(models.map((m) => m.provider)));
  const count = models.length;
  const activeModel = active === null ? null : models[active];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight">Consensus Score</h2>
          <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
            Mean of {runsPerModel} independent runs per configuration, higher is better
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--ink-muted)]">
          {providers.map((p) => (
            <span key={p} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: providerColor(p) }} />
              {p}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="relative inline-block h-3 w-[7px]">
              <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--ink)]/60" />
              <span className="absolute inset-x-0 top-0 h-px bg-[var(--ink)]/60" />
              <span className="absolute inset-x-0 bottom-0 h-px bg-[var(--ink)]/60" />
            </span>
            ±1σ
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-[7px] w-[7px] rotate-45 border-[1.5px] border-[var(--ink)] bg-[var(--surface)]" />
            Peak run
          </span>
        </div>
      </div>

      {count === 0 ? (
        <EmptyState />
      ) : (
        <div className="-mx-2 overflow-x-auto px-2 pb-1">
          <div
            className="relative"
            style={{
              minWidth: Y_GUTTER + LABEL_LEAD + count * COLUMN_MIN_WIDTH,
              paddingLeft: Y_GUTTER + LABEL_LEAD,
            }}
          >
            <div className="relative h-[300px]">
              <div className="absolute inset-x-0 bottom-0" style={{ top: HEADROOM }}>
                {Y_TICKS.map((t) => (
                  <div
                    key={t}
                    className={`absolute inset-x-0 ${
                      t === 0
                        ? "border-t border-[var(--ink)]/25"
                        : "border-t border-dashed border-[var(--ink)]/[0.09]"
                    }`}
                    style={{ bottom: `${t}%` }}
                  >
                    <span
                      className="font-mono-num absolute -translate-y-1/2 pr-2.5 text-right text-[10.5px] text-[var(--ink-muted)]"
                      style={{ right: "100%", width: Y_GUTTER + LABEL_LEAD }}
                    >
                      {t}
                    </span>
                  </div>
                ))}

                <div key={animationKey} className="absolute inset-0 flex">
                  {models.map((m, i) => (
                    <Column
                      key={m.id}
                      model={m}
                      index={i}
                      dimmed={active !== null && active !== i}
                      onActivate={() => setActive(i)}
                      onDeactivate={() => setActive((cur) => (cur === i ? null : cur))}
                    />
                  ))}
                </div>
              </div>

              {activeModel && active !== null && (
                <TooltipAnchor index={active} count={count}>
                  <ModelDetailCard model={activeModel} />
                </TooltipAnchor>
              )}
            </div>

            <div key={`labels-${animationKey}`} className="flex">
              {models.map((m, i) => (
                <div
                  key={m.id}
                  className="flex-1 transition-opacity duration-300"
                  style={{
                    minWidth: COLUMN_MIN_WIDTH,
                    opacity: active !== null && active !== i ? 0.45 : 1,
                  }}
                >
                <div
                  className="cb-fade-up relative flex flex-col items-center pt-2.5"
                  style={{ animationDelay: `${Math.min(i * 30, 600) + 260}ms` }}
                >
                  <ModelLogo modelName={m.name} size={18} />
                  <span className="font-mono-num mt-1.5 rounded-[4px] border border-[var(--border)] px-1 text-[9.5px] leading-[14px] font-medium text-[var(--ink-muted)]">
                    {effortShort(m.thinkingLevel)}
                  </span>
                  <div className="relative h-[92px] w-full">
                    <span
                      title={m.name}
                      className="absolute top-2 right-1/2 block max-w-[112px] origin-top-right -rotate-[40deg] truncate whitespace-nowrap text-[11px] leading-[14px] text-[var(--ink)]"
                    >
                      {m.name}
                    </span>
                  </div>
                </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Column({
  model,
  index,
  dimmed,
  onActivate,
  onDeactivate,
}: {
  model: PublicModelResult;
  index: number;
  dimmed: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}) {
  const color = providerColor(model.provider);
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  const score = clamp(model.score);
  const lo = clamp(model.score - model.stdDev);
  const hi = clamp(model.score + model.stdDev);
  const peak = clamp(model.bestRunScore);
  const labelBase = Math.max(hi, peak);
  const delay = Math.min(index * 30, 600);

  return (
    <button
      type="button"
      aria-label={`${model.name}, score ${model.score.toFixed(1)}`}
      className="group relative h-full flex-1 cursor-default outline-none"
      style={{ minWidth: COLUMN_MIN_WIDTH }}
      onMouseEnter={onActivate}
      onMouseLeave={onDeactivate}
      onFocus={onActivate}
      onBlur={onDeactivate}
    >
      <span className="absolute inset-x-[3px] -top-2 bottom-0 rounded-md bg-[var(--ink)]/[0.035] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />

      <span
        className="absolute inset-x-0 bottom-0 flex justify-center transition-[height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ height: `${score}%`, opacity: dimmed ? 0.35 : 1 }}
      >
        <span
          className="cb-rise block h-full w-[58%] max-w-[34px] rounded-t-[5px]"
          style={{
            animationDelay: `${delay}ms`,
            background: `linear-gradient(180deg, ${color} 0%, ${color}E6 100%)`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28)`,
          }}
        />
      </span>

      <span
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{ opacity: dimmed ? 0.35 : 1 }}
      >
      <span className="cb-fade-in absolute inset-0" style={{ animationDelay: `${delay + 420}ms` }}>
        <span
          className="absolute left-1/2 w-px -translate-x-1/2 bg-[var(--ink)]/55"
          style={{ bottom: `${lo}%`, height: `${Math.max(0.3, hi - lo)}%` }}
        />
        <span className="absolute left-1/2 h-px w-2 -translate-x-1/2 bg-[var(--ink)]/55" style={{ bottom: `${hi}%` }} />
        <span className="absolute left-1/2 h-px w-2 -translate-x-1/2 bg-[var(--ink)]/55" style={{ bottom: `${lo}%` }} />
        <span
          className="absolute left-1/2 h-[7px] w-[7px] -translate-x-1/2 translate-y-1/2 rotate-45 border-[1.5px] border-[var(--ink)] bg-[var(--surface)]"
          style={{ bottom: `${peak}%` }}
        />
        <span
          className="font-mono-num absolute left-1/2 -translate-x-1/2 text-[11px] font-semibold tracking-tight text-[var(--ink)]"
          style={{ bottom: `calc(${labelBase}% + 9px)` }}
        >
          {model.score.toFixed(1)}
        </span>
      </span>
      </span>
    </button>
  );
}

function TooltipAnchor({
  index,
  count,
  children,
}: {
  index: number;
  count: number;
  children: React.ReactNode;
}) {
  const leftEdge = ((index + 1) / count) * 100;
  const rightEdge = (index / count) * 100;
  const placeRight = (index + 0.5) / count < 0.55;
  return (
    <div
      className="cb-fade-in pointer-events-none absolute top-1 z-10"
      style={
        placeRight
          ? { left: `calc(${leftEdge}% + 6px)` }
          : { left: `calc(${rightEdge}% - 6px)`, transform: "translateX(-100%)" }
      }
    >
      {children}
    </div>
  );
}

export function EmptyState() {
  return (
    <p className="py-16 text-center text-[13px] text-[var(--ink-muted)]">
      No configurations match these filters.
    </p>
  );
}
