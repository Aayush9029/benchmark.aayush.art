import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BENCHMARKS, type BenchmarkEntry } from "../src/benchmarks/registry.ts";

const root = resolve(import.meta.dir, "..");
const site = "https://benchmark.aayush.art";
const today = new Date().toISOString().slice(0, 10);

function renderPaper(benchmark: BenchmarkEntry, source: string): void {
  const manuscript = readFileSync(resolve(root, source), "utf8");
  const [title, subtitle, author, ...sections] = manuscript.trim().split(/\n\n/);
  const titleText = title.replace(/^# /, "");
  const subtitleText = subtitle.replace(/^\*|\*$/g, "");
  const fullTitle = `${titleText}: ${subtitleText}`;
  const abstract = manuscript.split("## Abstract")[1].split("\n## ")[0].trim();
  const description = abstract.split(/(?<=\.) /).slice(0, 2).join(" ").replace(/"/g, "&quot;");
  const base = `/${benchmark.slug}`;
  const url = `${site}${base}/paper/`;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: fullTitle,
    name: fullTitle,
    abstract,
    url,
    mainEntityOfPage: url,
    inLanguage: "en",
    datePublished: "2026-12-06",
    dateModified: today,
    author: { "@type": "Person", name: "Aayush Pokharel", url: "https://aayush.art/" },
    publisher: { "@type": "Organization", name: "benchmark.aayush.art", url: `${site}/` },
    isPartOf: { "@type": "WebSite", name: "benchmark.aayush.art", url: `${site}/` },
    about: { "@type": "Dataset", name: benchmark.name, url: `${site}${base}/` },
  }).replace(/</g, "\\u003c");
  let referenceNumber = 0;
  const body = Bun.markdown.html(sections.join("\n\n"))
    .replace(/<li>/g, () => `<li id="ref-${++referenceNumber}">`)
    .replace(/\[(\d+)\]/g, '<a class="cite" href="#ref-$1" aria-label="Reference $1">[$1]</a>');

  mkdirSync(resolve(root, `public${base}/paper`), { recursive: true });
  writeFileSync(resolve(root, `public${base}/paper.md`), manuscript);
  writeFileSync(resolve(root, `public${base}/paper/index.html`), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titleText} · ${benchmark.name}</title>
<meta name="description" content="${description}">
<meta name="author" content="Aayush Pokharel">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${benchmark.name}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="article:author" content="Aayush Pokharel">
<meta property="article:modified_time" content="${today}">
<meta property="og:image" content="${site}${base}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:image" content="${site}${base}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${fullTitle}">
<meta name="twitter:description" content="${description}">
<meta name="citation_title" content="${fullTitle}">
<meta name="citation_author" content="Pokharel, Aayush">
<meta name="citation_publication_date" content="2026/12">
<link rel="canonical" href="${url}">
<link rel="alternate" type="text/markdown" href="${base}/paper.md">
<script type="application/ld+json">${jsonLd}</script>
<link rel="stylesheet" href="/shared/paper.css">
</head>
<body>
<nav aria-label="Paper navigation"><a href="${base}/">← ${benchmark.name}</a><button type="button" onclick="window.print()">Print / Save PDF</button></nav>
<main><article>
<header><h1>${titleText}</h1><p class="subtitle">${subtitleText}</p><p class="byline">${author}</p></header>
${body}
</article></main>
</body>
</html>\n`);
}

const urls = [`${site}/`];
for (const benchmark of BENCHMARKS) {
  urls.push(`${site}/${benchmark.slug}/`);
  if (benchmark.paper) {
    renderPaper(benchmark, benchmark.paper.source);
    urls.push(`${site}/${benchmark.slug}/paper/`);
  }
}

writeFileSync(resolve(root, "public/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `<url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>\n`);
