import { createElement, type ReactNode } from "react";

export type BrandIconId = "concept-1" | "concept-2" | "concept-3" | "concept-4";

export interface BrandIconSpec {
  id: BrandIconId;
  number: 1 | 2 | 3 | 4;
  name: string;
  author: string;
  rationale: string;
  svgString: string;
  renderChildren: () => ReactNode[];
}

export const DEFAULT_BRAND_ICON_ID: BrandIconId = "concept-3";

export const BRAND_ICONS: BrandIconSpec[] = [
  {
    id: "concept-1",
    number: 1,
    name: "Oblique Lens",
    author: "Codex",
    rationale:
      "An off-axis lens opens inside a solid disc. The outer circle holds the frame of reference steady while the angled opening suggests how lived context changes what comes into view.",
    svgString:
      '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" fill-rule="evenodd" d="M16 2a14 14 0 1 1 0 28 14 14 0 1 1 0-28ZM7 22Q10 9 25 10Q22 23 7 22Z"/></svg>',
    renderChildren: () => [
      createElement("path", {
        key: "p1",
        fill: "currentColor",
        fillRule: "evenodd",
        d: "M16 2a14 14 0 1 1 0 28 14 14 0 1 1 0-28ZM7 22Q10 9 25 10Q22 23 7 22Z",
      }),
    ],
  },
  {
    id: "concept-2",
    number: 2,
    name: "Between the Lines",
    author: "Codex",
    rationale:
      "Two opposing editorial brackets frame a shorter middle rule. The brackets read as an exchange between speakers, and the line held between them gives shared unspoken meaning a visible place.",
    svgString:
      '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M2 4h24v4H6v4H2z"/><rect x="8" y="14" width="16" height="4" fill="currentColor"/><path fill="currentColor" d="M30 28H6v-4h20v-4h4z"/></svg>',
    renderChildren: () => [
      createElement("path", {
        key: "p1",
        fill: "currentColor",
        d: "M2 4h24v4H6v4H2z",
      }),
      createElement("rect", {
        key: "r1",
        x: 8,
        y: 14,
        width: 16,
        height: 4,
        fill: "currentColor",
      }),
      createElement("path", {
        key: "p2",
        fill: "currentColor",
        d: "M30 28H6v-4h20v-4h4z",
      }),
    ],
  },
  {
    id: "concept-3",
    number: 3,
    name: "Threshold",
    author: "Sonnet",
    rationale:
      "Three nested brackets open toward the right around a single centered axis and point, evoking layered cultural surface, subtext, and shared interpretation.",
    svgString:
      '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M28 4H4V28H28" stroke="currentColor" stroke-width="2" opacity="0.22"/><path d="M24 8H8V24H24" stroke="currentColor" stroke-width="2" opacity="0.55"/><path d="M20 12H12V20H20" stroke="currentColor" stroke-width="2"/><line x1="16" y1="16" x2="28" y2="16" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="16" r="1.75" fill="currentColor"/></svg>',
    renderChildren: () => [
      createElement("path", {
        key: "p1",
        d: "M28 4H4V28H28",
        stroke: "currentColor",
        strokeWidth: 2,
        opacity: 0.22,
      }),
      createElement("path", {
        key: "p2",
        d: "M24 8H8V24H24",
        stroke: "currentColor",
        strokeWidth: 2,
        opacity: 0.55,
      }),
      createElement("path", {
        key: "p3",
        d: "M20 12H12V20H20",
        stroke: "currentColor",
        strokeWidth: 2,
      }),
      createElement("line", {
        key: "l1",
        x1: 16,
        y1: 16,
        x2: 28,
        y2: 16,
        stroke: "currentColor",
        strokeWidth: 2,
      }),
      createElement("circle", {
        key: "c1",
        cx: 16,
        cy: 16,
        r: 1.75,
        fill: "currentColor",
      }),
    ],
  },
  {
    id: "concept-4",
    number: 4,
    name: "Facet Compass",
    author: "Sonnet",
    rationale:
      "Four geometric diamond facets separated by a negative-space crosshair with stepped opacity values from primary signal to subtle ambient context.",
    svgString:
      '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="17,3 29,15 17,15" fill="currentColor"/><polygon points="29,17 17,29 17,17" fill="currentColor" opacity="0.55"/><polygon points="15,29 3,17 15,17" fill="currentColor" opacity="0.22"/><polygon points="3,15 15,3 15,15" fill="currentColor" opacity="0.55"/></svg>',
    renderChildren: () => [
      createElement("polygon", {
        key: "g1",
        points: "17,3 29,15 17,15",
        fill: "currentColor",
      }),
      createElement("polygon", {
        key: "g2",
        points: "29,17 17,29 17,17",
        fill: "currentColor",
        opacity: 0.55,
      }),
      createElement("polygon", {
        key: "g3",
        points: "15,29 3,17 15,17",
        fill: "currentColor",
        opacity: 0.22,
      }),
      createElement("polygon", {
        key: "g4",
        points: "3,15 15,3 15,15",
        fill: "currentColor",
        opacity: 0.55,
      }),
    ],
  },
];

export function resolveBrandIconId(override?: BrandIconId): BrandIconId {
  if (override && BRAND_ICONS.some((b) => b.id === override)) {
    return override;
  }
  if (typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search).get("icon");
    if (param === "1") return "concept-1";
    if (param === "2") return "concept-2";
    if (param === "3") return "concept-3";
    if (param === "4") return "concept-4";
    if (param && BRAND_ICONS.some((b) => b.id === param)) {
      return param as BrandIconId;
    }
  }
  return DEFAULT_BRAND_ICON_ID;
}

export function getBrandIcon(id?: BrandIconId): BrandIconSpec {
  const resolved = resolveBrandIconId(id);
  return BRAND_ICONS.find((b) => b.id === resolved) ?? BRAND_ICONS[2]!;
}

export function CultureBenchMark({
  iconId,
  size = 24,
  className = "",
}: {
  iconId?: BrandIconId;
  size?: number;
  className?: string;
}) {
  const spec = getBrandIcon(iconId);
  return createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 32 32",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      className,
      "aria-label": `CultureBench — ${spec.name}`,
      role: "img",
    },
    ...spec.renderChildren()
  );
}
