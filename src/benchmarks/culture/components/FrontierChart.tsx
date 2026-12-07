import { useEffect, useMemo, useState } from "react";
import { ModelLogo, ProviderLogo } from "../../../assets/modelIcons.tsx";
import {
  effortLabel,
  formatCost,
  formatPointsPerDollar,
  paretoFrontier,
  providerColor,
} from "../lib/format.ts";
import type { PublicModelResult } from "../types.ts";
import { EffortPill } from "./ModelTooltip.tsx";

const W = 860;
const H = 470;
const PAD_L = 58;
const PAD_R = 28;
const PAD_T = 24;
const PAD_B = 58;
const X0 = PAD_L + 20;
const X1 = W - PAD_R - 12;
const POINT_R = 6.5;
const PILL_H = 20;
const PILL_PAD_X = 7;
const LABEL_FONT = '500 10.5px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
const LINEAR_THRESHOLD = 0.01;
const COST_TICKS = [0, 0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10];
const AUTO_LABEL_LIMIT = 10;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PlacedLabel {
  model: PublicModelResult;
  text: string;
  rect: Rect;
  leader: Segment;
}

const symlog = (cost: number) => Math.log10(1 + Math.max(0, cost) / LINEAR_THRESHOLD);

function costTickLabel(t: number): string {
  if (t === 0) return "Free / $0";
  return `$${t.toFixed(2)}`;
}

let measureCtx: CanvasRenderingContext2D | null | undefined;
function measureText(text: string): number {
  if (measureCtx === undefined) {
    measureCtx = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
  }
  if (measureCtx) {
    measureCtx.font = LABEL_FONT;
    return measureCtx.measureText(text).width * 1.06 + 2;
  }
  return text.length * 6.2;
}

function overlaps(a: Rect, b: Rect, margin: number): boolean {
  return (
    a.x < b.x + b.w + margin &&
    b.x < a.x + a.w + margin &&
    a.y < b.y + b.h + margin &&
    b.y < a.y + a.h + margin
  );
}

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function leaderSegment(cx: number, cy: number, r: Rect): Segment {
  return {
    x1: cx,
    y1: cy,
    x2: Math.min(Math.max(cx, r.x), r.x + r.w),
    y2: Math.min(Math.max(cy, r.y), r.y + r.h),
  };
}

function segmentHitsRect(s: Segment, r: Rect, margin: number): boolean {
  const minX = r.x - margin;
  const maxX = r.x + r.w + margin;
  const minY = r.y - margin;
  const maxY = r.y + r.h + margin;
  const dx = s.x2 - s.x1;
  const dy = s.y2 - s.y1;
  let t0 = 0;
  let t1 = 1;
  const clip = (p: number, q: number) => {
    if (p === 0) return q >= 0;
    const t = q / p;
    if (p < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
    return true;
  };
  return (
    clip(-dx, s.x1 - minX) &&
    clip(dx, maxX - s.x1) &&
    clip(-dy, s.y1 - minY) &&
    clip(dy, maxY - s.y1) &&
    t1 - t0 > 0.001
  );
}

const RADII = [9, 16, 26, 38, 52, 68, 86, 108, 134, 164, 200, 240];
const ANGLES = [0, 180, -28, 28, -152, 152, -90, 90, -58, 58, -122, 122];

function placeLabels(
  points: Array<{ model: PublicModelResult; cx: number; cy: number }>,
  labelled: PublicModelResult[],
  bounds: Rect
): PlacedLabel[] {
  const obstacles: Rect[] = points.map((p) => ({
    x: p.cx - POINT_R - 2,
    y: p.cy - POINT_R - 2,
    w: (POINT_R + 2) * 2,
    h: (POINT_R + 2) * 2,
  }));
  const inBounds = (r: Rect) =>
    r.x >= bounds.x && r.y >= bounds.y && r.x + r.w <= bounds.x + bounds.w && r.y + r.h <= bounds.y + bounds.h;
  const clampRect = (r: Rect): Rect => ({
    ...r,
    x: Math.min(Math.max(r.x, bounds.x), bounds.x + bounds.w - r.w),
    y: Math.min(Math.max(r.y, bounds.y), bounds.y + bounds.h - r.h),
  });

  const placed: PlacedLabel[] = [];
  const unresolved: PlacedLabel[] = [];

  for (const model of labelled) {
    const p = points.find((pt) => pt.model.id === model.id);
    if (!p) continue;
    const text = `${model.name} · ${effortLabel(model.thinkingLevel)}`;
    const w = measureText(text) + PILL_PAD_X * 2;
    let found: Rect | null = null;
    const otherObstacles = obstacles.filter((_, i) => points[i]!.model.id !== model.id);

    search: for (const strict of [true, false]) {
      for (const radius of RADII) {
      for (const deg of ANGLES) {
        const rad = (deg * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const ax = p.cx + cos * (POINT_R + radius);
        const ay = p.cy + sin * (POINT_R + radius);
        const x = cos > 0.3 ? ax : cos < -0.3 ? ax - w : ax - w / 2;
        const y = sin < -0.3 ? ay - PILL_H : sin > 0.3 ? ay : ay - PILL_H / 2;
        const rect = { x, y, w, h: PILL_H };
        if (!inBounds(rect)) continue;
        if (obstacles.some((o) => overlaps(rect, o, 1))) continue;
        if (placed.some((l) => overlaps(rect, l.rect, 3))) continue;
        if (strict) {
          const seg = leaderSegment(p.cx, p.cy, rect);
          if (placed.some((l) => segmentHitsRect(seg, l.rect, 2))) continue;
          if (otherObstacles.some((o) => segmentHitsRect(seg, o, 0))) continue;
          if (placed.some((l) => segmentHitsRect(l.leader, rect, 2))) continue;
        }
        found = rect;
        break search;
      }
      }
    }

    if (found) {
      placed.push({ model, text, rect: found, leader: leaderSegment(p.cx, p.cy, found) });
    } else {
      unresolved.push({
        model,
        text,
        rect: clampRect({ x: p.cx + POINT_R + 8, y: p.cy - PILL_H / 2, w, h: PILL_H }),
        leader: { x1: p.cx, y1: p.cy, x2: p.cx, y2: p.cy },
      });
    }
  }

  if (unresolved.length > 0) {
    const all = [...placed, ...unresolved];
    for (let iter = 0; iter < 400; iter++) {
      let moved = false;
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const a = all[i]!.rect;
          const b = all[j]!.rect;
          if (!overlaps(a, b, 3)) continue;
          moved = true;
          const dy = a.y + a.h / 2 - (b.y + b.h / 2);
          const push = (PILL_H + 3 - Math.abs(dy)) / 2 + 0.5;
          const dir = dy >= 0 ? 1 : -1;
          all[i]!.rect = clampRect({ ...a, y: a.y + dir * push });
          all[j]!.rect = clampRect({ ...b, y: b.y - dir * push });
        }
      }
      if (!moved) break;
    }
    const kept: PlacedLabel[] = [];
    for (const l of all) {
      if (kept.every((k) => !overlaps(k.rect, l.rect, 2))) kept.push(l);
    }
    return kept;
  }

  return placed;
}

export function FrontierChart({ models }: { models: PublicModelResult[] }) {
  const [hovered, setHovered] = useState<PublicModelResult | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [fontEpoch, setFontEpoch] = useState(0);

  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) setFontEpoch((n) => n + 1);
    });
    return () => {
      alive = false;
    };
  }, []);

  const maxCost = Math.max(0, ...models.map((m) => m.avgCostUsd));
  const ticks = useMemo(() => {
    const ceiling = COST_TICKS.find((t) => t >= maxCost * 1.08 && t >= 0.1) ?? COST_TICKS[COST_TICKS.length - 1]!;
    return COST_TICKS.filter((t) => t <= ceiling);
  }, [maxCost]);
  const domainMax = symlog(ticks[ticks.length - 1]!);
  const toX = (cost: number) => X0 + (symlog(cost) / domainMax) * (X1 - X0);

  const scores = models.map((m) => m.score);
  const yLo = Math.max(0, Math.floor(((scores.length ? Math.min(...scores) : 0) - 6) / 5) * 5);
  const yHi = Math.min(100, Math.ceil(((scores.length ? Math.max(...scores) : 100) + 5) / 5) * 5);
  const yStep = yHi - yLo > 40 ? 10 : 5;
  const yTicks: number[] = [];
  for (let t = yLo; t <= yHi; t += yStep) yTicks.push(t);
  const toY = (score: number) => H - PAD_B - ((score - yLo) / Math.max(1, yHi - yLo)) * (H - PAD_T - PAD_B);

  const frontier = useMemo(() => paretoFrontier(models), [models]);
  const frontierIds = useMemo(() => new Set(frontier.map((m) => m.id)), [frontier]);

  const points = models.map((m) => ({ model: m, cx: toX(m.avgCostUsd), cy: toY(m.score) }));

  const labelled = useMemo(() => {
    const byPriority = [...models].sort((a, b) => {
      const fa = frontierIds.has(a.id) ? 0 : 1;
      const fb = frontierIds.has(b.id) ? 0 : 1;
      return fa - fb || b.score - a.score || a.avgCostUsd - b.avgCostUsd;
    });
    if (showAll || models.length <= AUTO_LABEL_LIMIT) return byPriority;
    const seenFamily = new Set<string>();
    return byPriority.filter((m) => {
      if (frontierIds.has(m.id)) {
        seenFamily.add(m.name);
        return true;
      }
      if (seenFamily.has(m.name)) return false;
      seenFamily.add(m.name);
      return true;
    });
  }, [models, frontierIds, showAll]);

  const labels = useMemo(
    () =>
      placeLabels(points, labelled, {
        x: PAD_L + 4,
        y: PAD_T,
        w: W - PAD_R - PAD_L - 4,
        h: H - PAD_B - PAD_T - 4,
      }),
    [labelled, ticks, yLo, yHi, fontEpoch]
  );

  const frontierPath = useMemo(() => {
    if (frontier.length === 0) return "";
    const pts = frontier.map((m) => ({ x: toX(m.avgCostUsd), y: toY(m.score) }));
    let d = `M${pts[0]!.x},${pts[0]!.y}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` H${pts[i]!.x} V${pts[i]!.y}`;
    }
    return d;
  }, [frontier, ticks, yLo, yHi]);
  const lastFrontier = frontier[frontier.length - 1];

  const providers = Array.from(new Set(models.map((m) => m.provider)));
  const hoverOrder = hovered
    ? [...points.filter((p) => p.model.id !== hovered.id), ...points.filter((p) => p.model.id === hovered.id)]
    : points;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight">Score vs. Cost per Run</h2>
          <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
            Symmetric log cost axis. Points toward the upper left give more score per dollar.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--ink-muted)]">
          {providers.map((p) => (
            <span key={p} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: providerColor(p) }} />
              {p}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <svg width="18" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="18" y2="4" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="4 3" />
            </svg>
            Pareto frontier
          </span>
          {models.length > AUTO_LABEL_LIMIT && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-pressed={showAll}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                showAll
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--border)] bg-[var(--surface)] hover:text-[var(--ink)]"
              }`}
            >
              Show all labels
            </button>
          )}
        </div>
      </div>

      <DetailStrip model={hovered} onFrontier={hovered ? frontierIds.has(hovered.id) : false} />

      {models.length === 0 ? (
        <p className="py-16 text-center text-[13px] text-[var(--ink-muted)]">
          No configurations match these filters.
        </p>
      ) : (
        <div className="-mx-2 mt-3 overflow-x-auto px-2">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block w-full min-w-[680px]"
            role="img"
            aria-label="Score versus average cost per run, with the Pareto frontier"
          >
            {yTicks.map((t) => (
              <g key={`y-${t}`}>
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

            {ticks.map((t) => (
              <g key={`x-${t}`}>
                <line
                  x1={toX(t)}
                  x2={toX(t)}
                  y1={PAD_T}
                  y2={H - PAD_B}
                  stroke="var(--ink)"
                  strokeOpacity={0.05}
                />
                <line
                  x1={toX(t)}
                  x2={toX(t)}
                  y1={H - PAD_B}
                  y2={H - PAD_B + 5}
                  stroke="var(--ink)"
                  strokeOpacity={0.3}
                />
                <text
                  x={toX(t)}
                  y={H - PAD_B + 20}
                  textAnchor="middle"
                  className="font-mono-num fill-[var(--ink-muted)] text-[10.5px]"
                >
                  {costTickLabel(t)}
                </text>
              </g>
            ))}

            <text
              x={(X0 + X1) / 2}
              y={H - 10}
              textAnchor="middle"
              className="fill-[var(--ink-muted)] text-[11px]"
            >
              Average cost per run (USD)
            </text>
            <text
              transform={`translate(14 ${(PAD_T + H - PAD_B) / 2}) rotate(-90)`}
              textAnchor="middle"
              className="fill-[var(--ink-muted)] text-[11px]"
            >
              Consensus score
            </text>

            {frontierPath && (
              <g className="cb-fade-in" style={{ animationDelay: "300ms" }}>
                <path
                  d={frontierPath}
                  fill="none"
                  stroke="var(--ink)"
                  strokeOpacity={hovered ? 0.25 : 0.55}
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                  strokeLinejoin="round"
                />
                {lastFrontier && (
                  <line
                    x1={toX(lastFrontier.avgCostUsd)}
                    x2={X1}
                    y1={toY(lastFrontier.score)}
                    y2={toY(lastFrontier.score)}
                    stroke="var(--ink)"
                    strokeOpacity={0.16}
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                  />
                )}
              </g>
            )}

            <g className="cb-fade-in" style={{ animationDelay: "420ms" }}>
              {labels.map((l) => {
                const p = points.find((pt) => pt.model.id === l.model.id)!;
                const nx = Math.min(Math.max(p.cx, l.rect.x), l.rect.x + l.rect.w);
                const ny = Math.min(Math.max(p.cy, l.rect.y), l.rect.y + l.rect.h);
                const dist = Math.hypot(nx - p.cx, ny - p.cy);
                if (dist <= POINT_R + 6) return null;
                const sx = p.cx + ((nx - p.cx) / dist) * (POINT_R + 1.5);
                const sy = p.cy + ((ny - p.cy) / dist) * (POINT_R + 1.5);
                const dim = hovered !== null && hovered.id !== l.model.id;
                return (
                  <line
                    key={`lead-${l.model.id}`}
                    x1={sx}
                    y1={sy}
                    x2={nx}
                    y2={ny}
                    stroke="var(--ink)"
                    strokeOpacity={dim ? 0.08 : 0.35}
                    strokeWidth={0.75}
                  />
                );
              })}
            </g>

            {hoverOrder.map(({ model: m, cx, cy }, i) => {
              const isHov = hovered?.id === m.id;
              const dim = hovered !== null && !isHov;
              const color = providerColor(m.provider);
              return (
                <g
                  key={m.id}
                  tabIndex={0}
                  role="button"
                  aria-label={`${m.name} ${effortLabel(m.thinkingLevel)}: score ${m.score.toFixed(1)}, ${formatCost(m.avgCostUsd)} per run`}
                  className="cursor-pointer outline-none"
                  onMouseEnter={() => setHovered(m)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(m)}
                  onBlur={() => setHovered(null)}
                >
                  <circle cx={cx} cy={cy} r={14} fill="transparent" />
                  {isHov && <circle cx={cx} cy={cy} r={13} fill={color} fillOpacity={0.14} />}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHov ? POINT_R + 1.5 : POINT_R}
                    fill={color}
                    fillOpacity={dim ? 0.25 : 0.92}
                    stroke={frontierIds.has(m.id) ? "var(--ink)" : "#ffffff"}
                    strokeOpacity={dim ? 0.3 : 1}
                    strokeWidth={frontierIds.has(m.id) ? 1.75 : 1.5}
                    className="cb-pop"
                    style={{ animationDelay: `${Math.min(i * 25, 500)}ms`, transformOrigin: `${cx}px ${cy}px` }}
                  />
                </g>
              );
            })}

            <g className="cb-fade-in pointer-events-none" style={{ animationDelay: "480ms" }}>
              {labels.map((l) => {
                const isHov = hovered?.id === l.model.id;
                const dim = hovered !== null && !isHov;
                const onFrontier = frontierIds.has(l.model.id);
                return (
                  <g key={`pill-${l.model.id}`} style={{ opacity: dim ? 0.2 : 1, transition: "opacity 200ms ease" }}>
                    <rect
                      x={l.rect.x}
                      y={l.rect.y}
                      width={l.rect.w}
                      height={l.rect.h}
                      rx={l.rect.h / 2}
                      fill={isHov ? "var(--ink)" : "var(--surface)"}
                      stroke="var(--ink)"
                      strokeOpacity={isHov ? 1 : onFrontier ? 0.28 : 0.12}
                    />
                    <text
                      x={l.rect.x + PILL_PAD_X}
                      y={l.rect.y + l.rect.h / 2 + 3.6}
                      className={`text-[10.5px] font-medium ${isHov ? "fill-[var(--bg)]" : "fill-[var(--ink)]"}`}
                    >
                      {l.text}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}

function DetailStrip({ model, onFrontier }: { model: PublicModelResult | null; onFrontier: boolean }) {
  return (
    <div className="flex min-h-[46px] flex-wrap items-center gap-x-5 gap-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-[12px]">
      {model ? (
        <>
          <span className="inline-flex items-center gap-2">
            <ModelLogo modelName={model.name} size={16} />
            <span className="font-semibold">{model.name}</span>
            <EffortPill model={model} />
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
            <ProviderLogo provider={model.provider} size={12} />
            {model.provider}
          </span>
          <Stat label="Score" value={`${model.score.toFixed(2)} ±${model.stdDev.toFixed(2)}`} />
          <Stat label="Peak" value={model.bestRunScore.toFixed(2)} />
          <Stat label="Cost / run" value={formatCost(model.avgCostUsd)} />
          <Stat label="Pts / $" value={formatPointsPerDollar(model)} />
          {onFrontier && (
            <span className="rounded-full border border-[var(--ink)]/25 px-2 py-[1px] text-[10.5px] font-medium">
              On frontier
            </span>
          )}
        </>
      ) : (
        <span className="text-[var(--ink-muted)]">
          Hover or focus a point to see its details. Outlined points sit on the Pareto frontier.
        </span>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="text-[10.5px] text-[var(--ink-muted)]">{label}</span>
      <span className="font-mono-num font-medium">{value}</span>
    </span>
  );
}
