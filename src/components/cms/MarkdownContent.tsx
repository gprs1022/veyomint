import React from "react";
import Link from "next/link";

function isSafeHref(href: string): boolean {
  return href.startsWith("https://") || href.startsWith("http://") || href.startsWith("/");
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-[var(--accent-tech-bg)] px-1.5 py-0.5 font-[var(--font-jetbrains-mono)] text-[0.875em] text-[var(--accent-tech-ink)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1] ?? "";
      const href = linkMatch[2] ?? "";
      if (isSafeHref(href)) {
        const external = href.startsWith("http");
        return external ? (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-tech-ink)] underline underline-offset-4 hover:opacity-80"
          >
            {label}
          </a>
        ) : (
          <Link
            key={idx}
            href={href}
            className="text-[var(--accent-tech-ink)] underline underline-offset-4 hover:opacity-80"
          >
            {label}
          </Link>
        );
      }
      return label;
    }
    return part;
  });
}

/**
 * Dependency-free, XSS-safe Markdown renderer without dangerouslySetInnerHTML.
 */
export function MarkdownContent({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-5 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-code)] p-4 font-[var(--font-jetbrains-mono)] text-xs leading-relaxed text-slate-100"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={`h3-${i}`} className="mt-8 mb-3 text-xl font-semibold text-[var(--text-primary)]">
          {renderInline(line.slice(4))}
        </h3>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={`h2-${i}`} className="mt-10 mb-3 text-2xl font-bold text-[var(--text-primary)]">
          {renderInline(line.slice(3))}
        </h2>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith("# ")) {
      blocks.push(
        <h1 key={`h1-${i}`} className="mt-6 mb-4 text-3xl font-bold text-[var(--text-primary)]">
          {renderInline(line.slice(2))}
        </h1>,
      );
      i += 1;
      continue;
    }

    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        ((lines[i] ?? "").trim().startsWith("- ") || (lines[i] ?? "").trim().startsWith("* "))
      ) {
        items.push((lines[i] ?? "").trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 list-disc space-y-2 pl-6 text-[var(--text-secondary)]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-4 list-decimal space-y-2 pl-6 text-[var(--text-secondary)]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    const paraLines: string[] = [line];
    i += 1;
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !(lines[i] ?? "").startsWith("#") &&
      !(lines[i] ?? "").trim().startsWith("- ") &&
      !(lines[i] ?? "").trim().startsWith("* ") &&
      !/^\d+\.\s+/.test((lines[i] ?? "").trim()) &&
      !(lines[i] ?? "").trim().startsWith("```")
    ) {
      paraLines.push(lines[i] ?? "");
      i += 1;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-4 max-w-[68ch] text-base leading-relaxed text-[var(--text-secondary)]">
        {renderInline(paraLines.join(" "))}
      </p>,
    );
  }

  return <div>{blocks}</div>;
}
