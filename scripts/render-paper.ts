import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const manuscript = readFileSync(resolve(root, "PAPER.md"), "utf8");
const [title, subtitle, author, ...sections] = manuscript.trim().split(/\n\n/);
const titleText = title.replace(/^# /, "");
const subtitleText = subtitle.replace(/^\*|\*$/g, "");
let referenceNumber = 0;
const body = Bun.markdown.html(sections.join("\n\n"))
  .replace(/<li>/g, () => `<li id="ref-${++referenceNumber}">`)
  .replace(/\[(\d+)\]/g, '<a class="cite" href="#ref-$1" aria-label="Reference $1">[$1]</a>');

writeFileSync(resolve(root, "public/paper.md"), manuscript);
writeFileSync(resolve(root, "public/paper/index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titleText} · CultureBench</title>
<meta name="description" content="${subtitleText}">
<meta name="citation_title" content="${titleText}: ${subtitleText}">
<meta name="citation_author" content="Pokharel, Aayush">
<meta name="citation_publication_date" content="2026/12">
<link rel="canonical" href="https://benchmark.aayush.art/paper/">
<link rel="stylesheet" href="/paper/paper.css">
</head>
<body>
<nav aria-label="Paper navigation"><a href="/">← CultureBench</a><button type="button" onclick="window.print()">Print / Save PDF</button></nav>
<main><article>
<header><h1>${titleText}</h1><p class="subtitle">${subtitleText}</p><p class="byline">${author}</p></header>
${body}
</article></main>
</body>
</html>\n`);
