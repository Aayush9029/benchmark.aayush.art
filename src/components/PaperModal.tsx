import { ExternalLink, FileText, X } from "lucide-react";

interface PaperModalProps {
  open: boolean;
  markdown: string;
  onClose: () => void;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[var(--ink)]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return (
        <em key={i} className="italic text-[var(--ink)]">
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="font-mono-num rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[12.5px] text-[var(--ink)]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={i}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--ink)]"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function MarkdownArticle({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (line.startsWith("# ")) {
      blocks.push(
        <h1
          key={i}
          className="font-editorial text-[34px] leading-[1.08] tracking-tight text-[var(--ink)]"
        >
          {renderInline(line.slice(2))}
        </h1>
      );
      i += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={i}
          className="mt-8 border-b border-[var(--border)] pb-1.5 text-[17px] font-semibold tracking-tight text-[var(--ink)]"
        >
          {renderInline(line.slice(3))}
        </h2>
      );
      i += 1;
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={i}
          className="mt-5 text-[14.5px] font-semibold text-[var(--ink)]"
        >
          {renderInline(line.slice(4))}
        </h3>
      );
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i]!.startsWith("> ")) {
        quoteLines.push(lines[i]!.slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="border-l-2 border-[var(--border)] pl-4 text-[14px] italic leading-relaxed text-[var(--ink-muted)]"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>
      );
      continue;
    }

    if (line.trim().startsWith("$$")) {
      const mathLines: string[] = [];
      if (line.trim() !== "$$") {
        mathLines.push(line.replace(/\$\$/g, "").trim());
        i += 1;
      } else {
        i += 1;
        while (i < lines.length && !lines[i]!.trim().startsWith("$$")) {
          mathLines.push(lines[i]!);
          i += 1;
        }
        i += 1;
      }
      blocks.push(
        <pre
          key={`m-${i}`}
          className="font-mono-num overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[13px] text-[var(--ink)]"
        >
          {mathLines.join("\n")}
        </pre>
      );
      continue;
    }

    if (line.trim().startsWith("|") && lines[i + 1]?.trim().startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i]!.trim().startsWith("|")) {
        tableLines.push(lines[i]!.trim());
        i += 1;
      }
      const parseRow = (row: string) =>
        row
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const header = parseRow(tableLines[0]!);
      const bodyRows = tableLines.slice(2).map(parseRow);
      blocks.push(
        <div
          key={`t-${i}`}
          className="overflow-x-auto rounded-xl border border-[var(--border)]"
        >
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                {header.map((h, hi) => (
                  <th key={hi} className="px-3 py-2 font-medium">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {bodyRows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-[var(--ink)]">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (/^[-*] /.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*] /.test(lines[i]!.trim())) {
        items.push(lines[i]!.trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[var(--ink-muted)]">
          {items.map((item, li) => (
            <li key={li}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\. /.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i]!.trim())) {
        items.push(lines[i]!.trim().replace(/^\d+\. /, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="list-decimal space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[var(--ink-muted)]"
        >
          {items.map((item, li) => (
            <li key={li}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    if (line.trim() === "---") {
      blocks.push(<hr key={i} className="border-[var(--border)]" />);
      i += 1;
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i]!.trim() !== "" &&
      !lines[i]!.startsWith("#") &&
      !lines[i]!.startsWith(">") &&
      !lines[i]!.trim().startsWith("|") &&
      !lines[i]!.trim().startsWith("$$") &&
      !/^[-*] /.test(lines[i]!.trim()) &&
      !/^\d+\. /.test(lines[i]!.trim()) &&
      lines[i]!.trim() !== "---"
    ) {
      paraLines.push(lines[i]!);
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`} className="text-[14.5px] leading-[1.7] text-[var(--ink-muted)]">
        {renderInline(paraLines.join(" "))}
      </p>
    );
  }

  return <article className="space-y-4">{blocks}</article>;
}

export function PaperModal({ open, markdown, onClose }: PaperModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="CultureBench Paper"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg)] px-6 py-3.5">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--ink)]">
            <FileText className="h-4 w-4 text-[var(--ink-muted)]" />
            <span>CultureBench Whitepaper</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/paper.md"
              target="_blank"
              rel="noreferrer"
              className="font-mono-num inline-flex items-center gap-1 text-[11.5px] text-[var(--ink-muted)] underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--ink)]"
            >
              paper.md <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close paper"
              className="rounded-lg p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto px-7 py-6">
          <MarkdownArticle markdown={markdown} />
        </div>
      </div>
    </div>
  );
}
