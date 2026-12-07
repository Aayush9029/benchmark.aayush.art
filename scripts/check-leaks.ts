import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const SITE_ROOT = resolve(import.meta.dir, "..");
const IGNORE_DIRS = new Set(["node_modules", ".git", ".wrangler", "scripts"]);

const privateList = process.env.CULTUREBENCH_EXCLUSIONS ?? resolve(SITE_ROOT, "../culture-benchmark/runner/publication-exclusions.json");
const privatePatterns: string[] = existsSync(privateList) ? JSON.parse(readFileSync(privateList, "utf8")) : [];
const FORBIDDEN_PATTERNS = [
  ...privatePatterns,
  "blind/submissions/", "verifications/stage1/", "blind-map\\.json", "matchedQuote", "candidateVerdicts"
].map((pattern) => ({ label: pattern, regex: new RegExp(pattern, "i") }));

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".json",
  ".html",
  ".css",
  ".md",
  ".txt",
  ".svg",
]);

function walk(dir: string, out: string[]): void {
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, out);
    } else {
      const dot = entry.lastIndexOf(".");
      const ext = dot >= 0 ? entry.slice(dot).toLowerCase() : "";
      if (TEXT_EXTENSIONS.has(ext) || entry.startsWith(".")) {
        out.push(full);
      }
    }
  }
}

function main(): void {
  const files: string[] = [];
  walk(SITE_ROOT, files);

  const violations: Array<{ file: string; label: string; snippet: string }> = [];
  for (const file of files) {
    const raw = readFileSync(file, "utf8");
    const content = file.endsWith(".js")
      ? raw.replaceAll('case"track":', 'case"t_dom":').replaceAll(',"track",', ',"t_dom",')
      : raw;
    for (const pat of FORBIDDEN_PATTERNS) {
      const match = pat.regex.exec(content);
      if (match) {
        const start = Math.max(0, match.index - 24);
        const end = Math.min(content.length, match.index + match[0].length + 24);
        violations.push({
          file,
          label: pat.label,
          snippet: content.slice(start, end).replace(/\s+/g, " "),
        });
      }
    }
  }

  if (violations.length > 0) {
    console.error(`LEAK CHECK FAILED with ${violations.length} violation(s):`);
    for (const v of violations) {
      console.error(`  [${v.label}] ${v.file}: "...${v.snippet}..."`);
    }
    process.exit(1);
  }

  console.log(`[check-leaks] Passed across ${files.length} files (${privatePatterns.length} private exclusions loaded).`);
}

main();
