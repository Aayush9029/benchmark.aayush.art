import { useMemo, useState } from "react";
import { ModelLogo, ProviderLogo } from "../../../assets/modelIcons.tsx";
import {
  EFFORT_LEVELS,
  EFFORT_ORDER,
  effortLabel,
  formatCost,
  providerColor,
} from "../lib/format.ts";
import type { PublicModelResult, ThinkingLevel } from "../types.ts";

type EffortFilter = ThinkingLevel | "all";

interface Family {
  name: string;
  provider: string;
  color: string;
  entries: PublicModelResult[];
}

const W = 860;
const H = 380;
const PAD_L = 48;
const PAD_R = 200;
const PAD_T = 22;
const PAD_B = 44;
const LABEL_GAP = 22;

function buildFamilies(models: PublicModelResult[]): Family[] {
  const map = new Map<string, PublicModelResult[]>();
  for (const m of models) {
    const list = map.get(m.name) ?? [];
    list.push(m);
    map.set(m.name, list);
  }
  const variantByProvider = new Map<string, number>();
  return [...map.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([name, list]) => ({
      name,
      provider: list[0]!.provider,
      entries: [...list].sort((a, b) => EFFORT_ORDER[a.thinkingLevel] - EFFORT_ORDER[b.thinkingLevel]),
    }))
    .sort((a, b) => Math.max(...b.entries.map((e) => e.score)) - Math.max(...a.entries.map((e) => e.score)))
    .map((f) => {
      const variant = variantByProvider.get(f.provider) ?? 0;
      variantByProvider.set(f.provider, variant + 1);
      return { ...f, color: providerColor(f.provider, variant) };
    });
}

function resolveVertical(desired: number[], gap: number, min: number, max: number): number[] {
  const order = desired.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const placed = order.map((o) => Math.min(max, Math.max(min, o.y)));
  for (let k = 1; k < placed.length; k++) {
    placed[k] = Math.max(placed[k]!, placed[k - 1]! + gap);
  }
  for (let k = placed.length - 1; k >= 0; k--) {
    const limit = k === placed.length - 1 ? max : placed[k + 1]! - gap;
    placed[k] = Math.min(placed[k]!, limit);
  }
  const out = new Array<number>(desired.length);
  order.forEach((o, k) => {
    out[o.i] = placed[k]!;
  });
  return out;
}

export function EffortChart({
  models,
  effortFilter,
}: {
  models: PublicModelResult[];
  effortFilter: EffortFilter;
}) {
  const families = useMemo(() => buildFamilies(models), [models]);
  const [hoverFamily, setHoverFamily] = useState<string | null>(null);
  const [hoverPoint, setHoverPoint] = useState<PublicModelResult | null>(null);

  const allEntries = families.flatMap((f) => f.entries);
  const scores = allEntries.map((e) => e.score);
  const minScore = scores.length ? Math.min(...scores) : 0;
  const maxScore = scores.length ? Math.max(...scores) : 100;
  const yLo = Math.max(0, Math.floor((minScore - 3) / 5) * 5);
  const yHi = Math.min(100, Math.ceil((maxScore + 3) / 5) * 5);
  const step = yHi - yLo > 30 ? 10 : 5;
  const yTicks: number[] = [];
  for (let t = yLo; t <= yHi; t += step) yTicks.push(t);

  const plotL = PAD_L + 36;
  const plotR = W - PAD_R - 28;
  const toX = (level: ThinkingLevel) =>
    plotL + (EFFORT_ORDER[level] / (EFFORT_LEVELS.length - 1)) * (plotR - plotL);
  const toY = (score: number) =>
    H - PAD_B - ((score - yLo) / Math.max(1, yHi - yLo)) * (H - PAD_T - PAD_B);

  const terminals = families.map((f) => f.entries[f.entries.length - 1]!);
  const labelYs = resolveVertical(
    terminals.map((t) => toY(t.score)),
    LABEL_GAP,
    PAD_T + 6,
    H - PAD_B - 6
  );
  const gutterX = W - PAD_R + 22;
  const maxCost = Math.max(0.0001, ...allEntries.map((e) => e.avgCostUsd));

  const hoverFam = hoverPoint ? hoverPoint.name : hoverFamily;

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-[15px] font-semibold tracking-tight">Thinking Effort Scaling</h2>
        <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
          How each model family responds as its reasoning budget rises from Low to XHigh
        </p>
      </div>

      {families.length === 0 ? (
        <p className="py-16 text-center text-[13px] text-[var(--ink-muted)]">
          No model family in this selection has more than one effort level.
        </p>
      ) : (
        <>
          <div className="-mx-2 overflow-x-auto px-2">
            <div className="relative min-w-[680px]">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="block w-full"
                role="img"
                aria-label="Score by thinking effort for each model family"
              >
                {effortFilter !== "all" && (
                  <rect
                    x={toX(effortFilter) - 34}
                    y={PAD_T}
                    width={68}
                    height={H - PAD_T - PAD_B}
                    rx={8}
                    fill="var(--ink)"
                    fillOpacity={0.04}
                  />
                )}

                {yTicks.map((t) => (
                  <g key={t}>
                    <line
                      x1={PAD_L}
                      x2={W - PAD_R}
                      y1={toY(t)}
                      y2={toY(t)}
                      stroke="var(--ink)"
                      strokeOpacity={t === yLo ? 0.22 : 0.08}
                      strokeDasharray={t === yLo ? undefined : "3 4"}
                    />
                    <text
                      x={PAD_L - 10}
                      y={toY(t) + 3.5}
                      textAnchor="end"
                      className="font-mono-num fill-[var(--ink-muted)] text-[10.5px]"
                    >
                      {t}
                    </text>
                  </g>
                ))}

                {EFFORT_LEVELS.map((lvl) => (
                  <g key={lvl}>
                    <line
                      x1={toX(lvl)}
                      x2={toX(lvl)}
                      y1={PAD_T}
                      y2={H - PAD_B}
                      stroke="var(--ink)"
                      strokeOpacity={0.05}
                    />
                    <text
                      x={toX(lvl)}
                      y={H - PAD_B + 22}
                      textAnchor="middle"
                      className={`text-[11.5px] ${
                        effortFilter === lvl ? "fill-[var(--ink)] font-semibold" : "fill-[var(--ink-muted)]"
                      }`}
                    >
                      {effortLabel(lvl)}
                    </text>
                  </g>
                ))}

                {families.map((f, fi) => {
                  const dim = hoverFam !== null && hoverFam !== f.name;
                  const pts = f.entries.map((e) => `${toX(e.thinkingLevel)},${toY(e.score)}`);
                  const terminal = f.entries[f.entries.length - 1]!;
                  const tx = toX(terminal.thinkingLevel);
                  const ty = toY(terminal.score);
                  const ly = labelYs[fi]!;
                  return (
                    <g
                      key={f.name}
                      style={{ opacity: dim ? 0.18 : 1, transition: "opacity 220ms ease" }}
                      onMouseEnter={() => setHoverFamily(f.name)}
                      onMouseLeave={() => setHoverFamily(null)}
                    >
                      <polyline
                        points={pts.join(" ")}
                        fill="none"
                        stroke={f.color}
                        strokeWidth={hoverFam === f.name ? 3 : 2.25}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        pathLength={1}
                        className="cb-draw"
                        style={{ animationDelay: `${fi * 90}ms` }}
                      />
                      <path
                        d={`M${tx + 13},${ty} C${gutterX - 18},${ty} ${gutterX - 18},${ly} ${gutterX - 6},${ly}`}
                        fill="none"
                        stroke={f.color}
                        strokeOpacity={0.45}
                        strokeWidth={1}
                        strokeDasharray="2 3"
                      />
                      <text
                        x={gutterX}
                        y={ly + 4}
                        className="fill-[var(--ink)] text-[12px] font-semibold"
                      >
                        {f.name}
                        <tspan className="font-mono-num fill-[var(--ink-muted)] text-[11px] font-normal" dx={6}>
                          {terminal.score.toFixed(1)}
                        </tspan>
                      </text>

                      {f.entries.slice(0, -1).map((e) => (
                        <circle
                          key={e.id}
                          cx={toX(e.thinkingLevel)}
                          cy={toY(e.score)}
                          r={hoverPoint?.id === e.id ? 6 : 4.5}
                          fill="var(--surface)"
                          stroke={f.color}
                          strokeWidth={2}
                          className="cb-fade-in"
                          style={{ animationDelay: `${fi * 90 + 500}ms` }}
                        />
                      ))}
                      <g className="cb-fade-in" style={{ animationDelay: `${fi * 90 + 650}ms` }}>
                        <circle
                          cx={tx}
                          cy={ty}
                          r={hoverPoint?.id === terminal.id ? 13 : 11.5}
                          fill="var(--surface)"
                          stroke={f.color}
                          strokeWidth={1.75}
                        />
                        <g transform={`translate(${tx - 7},${ty - 7})`}>
                          <ModelLogo modelName={f.name} size={14} />
                        </g>
                      </g>

                      {f.entries.map((e) => (
                        <circle
                          key={`hit-${e.id}`}
                          cx={toX(e.thinkingLevel)}
                          cy={toY(e.score)}
                          r={14}
                          fill="transparent"
                          tabIndex={0}
                          aria-label={`${f.name} ${effortLabel(e.thinkingLevel)}: ${e.score.toFixed(1)}`}
                          className="cursor-pointer outline-none"
                          onMouseEnter={() => setHoverPoint(e)}
                          onMouseLeave={() => setHoverPoint(null)}
                          onFocus={() => setHoverPoint(e)}
                          onBlur={() => setHoverPoint(null)}
                        />
                      ))}
                    </g>
                  );
                })}
              </svg>

              {hoverPoint && (
                <PointTooltip
                  model={hoverPoint}
                  baseline={families.find((f) => f.name === hoverPoint.name)?.entries[0] ?? hoverPoint}
                  left={(toX(hoverPoint.thinkingLevel) / W) * 100}
                  top={(toY(hoverPoint.score) / H) * 100}
                  flip={EFFORT_ORDER[hoverPoint.thinkingLevel] >= 2}
                />
              )}
            </div>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {families.map((f) => (
              <FamilyCard
                key={f.name}
                family={f}
                maxCost={maxCost}
                highlighted={hoverFam === f.name}
                effortFilter={effortFilter}
                onEnter={() => setHoverFamily(f.name)}
                onLeave={() => setHoverFamily(null)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function signed(v: number, digits: number): string {
  return `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(digits)}`;
}

function PointTooltip({
  model,
  baseline,
  left,
  top,
  flip,
}: {
  model: PublicModelResult;
  baseline: PublicModelResult;
  left: number;
  top: number;
  flip: boolean;
}) {
  const isBase = baseline.id === model.id;
  return (
    <div
      className="cb-fade-in pointer-events-none absolute z-10 w-[220px] rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 p-3 shadow-[0_12px_32px_-12px_rgba(17,17,16,0.28)] backdrop-blur-sm"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        transform: flip ? "translate(calc(-100% - 18px), -50%)" : "translate(18px, -50%)",
      }}
    >
      <div className="flex items-center gap-2">
        <ModelLogo modelName={model.name} size={16} />
        <span className="truncate text-[12.5px] font-semibold">{model.name}</span>
      </div>
      <dl className="font-mono-num mt-2 space-y-1 text-[11.5px]">
        <Row label="Effort" value={effortLabel(model.thinkingLevel)} />
        <Row
          label="Score"
          value={`${model.score.toFixed(2)}${isBase ? "" : ` (${signed(model.score - baseline.score, 2)})`}`}
        />
        <Row
          label="Cost / run"
          value={`${formatCost(model.avgCostUsd)}${
            isBase ? "" : ` (${signed(model.avgCostUsd - baseline.avgCostUsd, 3)})`
          }`}
        />
        {!isBase && <Row label="Compared with" value={effortLabel(baseline.thinkingLevel)} />}
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="font-sans text-[var(--ink-muted)]">{label}</dt>
      <dd className="text-[var(--ink)]">{value}</dd>
    </div>
  );
}

function FamilyCard({
  family,
  maxCost,
  highlighted,
  effortFilter,
  onEnter,
  onLeave,
}: {
  family: Family;
  maxCost: number;
  highlighted: boolean;
  effortFilter: EffortFilter;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const base = family.entries[0]!;
  const top = family.entries[family.entries.length - 1]!;
  const gain = top.score - base.score;

  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`rounded-2xl border bg-[var(--bg)] p-5 transition-[border-color,box-shadow] duration-200 ${
        highlighted
          ? "border-[var(--ink)]/25 shadow-[0_8px_24px_-16px_rgba(17,17,16,0.35)]"
          : "border-[var(--border)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full border bg-[var(--surface)]"
            style={{ borderColor: family.color }}
          >
            <ModelLogo modelName={family.name} size={16} />
          </span>
          <div>
            <p className="text-[14px] font-semibold tracking-tight">{family.name}</p>
            <p className="inline-flex items-center gap-1 text-[11.5px] text-[var(--ink-muted)]">
              <ProviderLogo provider={family.provider} size={11} />
              {family.provider}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono-num text-[15px] font-semibold" style={{ color: gain >= 0 ? "#047857" : "#BE123C" }}>
            {signed(gain, 2)}
          </p>
          <p className="text-[10.5px] text-[var(--ink-muted)]">
            {effortLabel(base.thinkingLevel)} → {effortLabel(top.thinkingLevel)}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {family.entries.map((e, i) => {
          const delta = e.score - base.score;
          const focused = effortFilter === "all" || effortFilter === e.thinkingLevel;
          return (
            <div
              key={e.id}
              className="grid grid-cols-[46px_50px_58px_1fr] items-center gap-3 text-[12px] transition-opacity duration-200"
              style={{ opacity: focused ? 1 : 0.4 }}
            >
              <span className="text-[var(--ink-muted)]">{effortLabel(e.thinkingLevel)}</span>
              <span className="font-mono-num font-semibold">{e.score.toFixed(1)}</span>
              <span
                className={`font-mono-num justify-self-start rounded-md px-1.5 py-[1px] text-[10.5px] ${
                  i === 0
                    ? "bg-[var(--surface-subtle)] text-[var(--ink-muted)]"
                    : delta >= 0
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                }`}
              >
                {i === 0 ? "base" : signed(delta, 2)}
              </span>
              <div className="flex items-center gap-2.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{
                      width: `${Math.max(2, (e.avgCostUsd / maxCost) * 100)}%`,
                      backgroundColor: family.color,
                      opacity: 0.75,
                    }}
                  />
                </div>
                <span className="font-mono-num w-[52px] text-right text-[11px] text-[var(--ink-muted)]">
                  {formatCost(e.avgCostUsd)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-[10.5px] text-[var(--ink-muted)]">Bars show average cost per run.</p>
    </div>
  );
}
