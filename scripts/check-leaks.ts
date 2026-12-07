import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const SITE_ROOT = resolve(import.meta.dir, "..");
const IGNORE_DIRS = new Set(["node_modules", ".git", ".wrangler", "scripts"]);

const FORBIDDEN_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "kendrick", regex: /\bkendrick\b/i },
  { label: "lamar", regex: /\blamar\b/i },
  { label: "drake", regex: /\bdrake\b/i },
  { label: "not like us", regex: /not[\s_-]*like[\s_-]*us/i },
  { label: "knox", regex: /\bknox\b/i },
  { label: "charismatic", regex: /charismatic/i },
  { label: "ovo", regex: /\bovo\b/i },
  { label: "compton", regex: /\bcompton\b/i },
  { label: "a-minor", regex: /a[\s_-]*minor/i },
  { label: "mustard", regex: /\bmustard\b/i },
  { label: "youtu.be", regex: /youtu\.be/i },
  { label: "youtube", regex: /youtube/i },
  { label: "lyrics", regex: /\blyrics?\b/i },
  { label: "rubric", regex: /\brubrics?\b/i },
  { label: "diss track", regex: /diss[\s_-]*track/i },
  { label: "rap breakdown", regex: /rap[\s_-]*breakdown/i },
  { label: "4-faVA9dx6Q", regex: /4-faVA9dx6Q/i },
  { label: "qpmicfQuWXk", regex: /qpmicfQuWXk/i },
  { label: "derozan", regex: /derozan/i },
  { label: "teezo", regex: /teezo/i },
  { label: "amberlamps", regex: /amberlamps/i },
  { label: "chubbs", regex: /chubbs/i },
  { label: "baka", regex: /\bbaka\b/i },
  { label: "quavo", regex: /quavo/i },
  { label: "serena", regex: /serena/i },
  { label: "stockton", regex: /stockton/i },
  { label: "pedophil", regex: /pedophil/i },
  { label: "colonizer", regex: /colonizer/i },
  { label: "69 god", regex: /69\s*god/i },
  { label: "cell block", regex: /cell\s*block/i },
  { label: "pop culture", regex: /pop[\s_-]*culture/i },
  { label: "hip-hop", regex: /hip[\s_-]*hop/i },
  { label: "rap", regex: /\brap(per|ping|s)?\b/i },
  { label: "music", regex: /\bmusic(al)?\b/i },
  { label: "song", regex: /\bsongs?\b/i },
  { label: "album", regex: /\balbums?\b/i },
  { label: "artist", regex: /\bartists?\b/i },
  { label: "track", regex: /\btracks?\b/i },
  { label: "eminem", regex: /\beminem\b/i },
  { label: "alfred", regex: /\balfred'?s?\b/i },
  { label: "hitchcock", regex: /hitchcock/i },
  { label: "hi ren", regex: /\bhi[\s_-]*ren\b/i },
  { label: "stairway", regex: /\bstairway\b/i },
  { label: "zeppelin", regex: /zeppelin/i },
  { label: "ETZA8XLtcmo", regex: /ETZA8XLtcmo/i },
  { label: "gLGhV6NyAc0", regex: /gLGhV6NyAc0/i },
  { label: "HUCsUZuHlD8", regex: /HUCsUZuHlD8/i },
  { label: "FNZWghRSwYQ", regex: /FNZWghRSwYQ/i },
  { label: "rock song", regex: /rock[\s_-]*song/i },
  { label: "heavy metal", regex: /heavy[\s_-]*metal/i },
  { label: "guitar", regex: /\bguitar(s|ist)?\b/i },
];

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

  console.log(`[check-leaks] PASSED across ${files.length} files (0 forbidden terms).`);
}

main();
