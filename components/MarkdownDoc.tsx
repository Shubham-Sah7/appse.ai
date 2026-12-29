import React from "react";
import { slugifyHeading } from "@/lib/docs";

function renderInline(text: string): React.ReactNode[] {
  // Tokenize inline code, links, bold, and italics safely
  const nodes: React.ReactNode[] = [];
  const pattern =
    /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[0.875em] text-[#0F172A] border border-[#E2E8F0]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isExternal = href.startsWith("http");
        nodes.push(
          <a
            key={key++}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noreferrer" : undefined}
            className="font-medium text-[#4C5AFF] underline underline-offset-4 hover:text-[#124ACC]"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key++} className="font-semibold text-[#0F172A]">
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key++} className="italic text-[#334155]">
          {renderInline(token.slice(1, -1))}
        </em>
      );
    } else if (token.startsWith("http")) {
      nodes.push(
        <a
          key={key++}
          href={token}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#4C5AFF] underline underline-offset-4 hover:text-[#124ACC]"
        >
          {token}
        </a>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function MarkdownDoc({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    // Blank line
    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <div
          key={blockKey++}
          className="my-4 overflow-x-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
        >
          {lang && (
            <div className="border-b border-[#E2E8F0] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
              {lang}
            </div>
          )}
          <pre className="p-3.5 font-mono text-[13px] leading-6 text-[#0F172A]">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push(<hr key={blockKey++} className="my-8 border-[#E4E8F0]" />);
      i++;
      continue;
    }

    // Headings
    const hMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const plain = text.replace(/[`*_]/g, "").trim();
      const id = slugifyHeading(plain);
      if (level === 1) {
        blocks.push(
          <h1
            key={blockKey++}
            className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#0F172A] leading-tight"
          >
            {renderInline(text)}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={blockKey++}
            id={id}
            className="scroll-mt-24 pt-2 text-[20px] font-semibold tracking-tight text-[#0F172A]"
          >
            {renderInline(text)}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={blockKey++}
            className="pt-2 text-[16px] font-semibold text-[#0F172A]"
          >
            {renderInline(text)}
          </h3>
        );
      }
      i++;
      continue;
    }

    // Markdown table
    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|?$/.test(lines[i + 1].trim())
    ) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseRow(trimmed);
      i += 2; // skip header + divider
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        bodyRows.push(parseRow(lines[i]));
        i++;
      }

      blocks.push(
        <div
          key={blockKey++}
          className="my-4 overflow-x-auto rounded-lg border border-[#E4E8F0] bg-white"
        >
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#E4E8F0] bg-[#F8FAFC] text-[12px] font-semibold text-[#475569]">
                {headers.map((h, idx) => (
                  <th key={idx} className="px-4 py-2.5">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#F8FAFC]/60">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-4 py-2.5 align-top text-[#334155]"
                    >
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

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={blockKey++}
          className="my-4 border-l-2 border-[#4C5AFF] bg-[#F8FAFC] px-4 py-3 text-[14.5px] leading-7 text-[#334155] rounded-r-md"
        >
          {quoteLines.map((qLine, idx) => (
            <p key={idx} className={idx > 0 ? "mt-2" : undefined}>
              {renderInline(qLine)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered or Ordered List (with indented sub-bullets support)
    if (/^([-*]|\d+\.)\s+/.test(trimmed)) {
      const isOrdered = /^\d+\.\s+/.test(trimmed);
      const items: { text: string; subItems: string[] }[] = [];

      while (i < lines.length) {
        const line = lines[i];
        const lineTrim = line.trim();
        if (!lineTrim) break;

        if (/^\s{2,}[-*]\s+/.test(line) && items.length > 0) {
          items[items.length - 1].subItems.push(
            lineTrim.replace(/^[-*]\s+/, "")
          );
          i++;
          continue;
        }

        const itemMatch = isOrdered
          ? /^\d+\.\s+(.+)$/.exec(lineTrim)
          : /^[-*]\s+(.+)$/.exec(lineTrim);

        if (!itemMatch) break;
        items.push({ text: itemMatch[1], subItems: [] });
        i++;
      }

      const ListTag = isOrdered ? "ol" : "ul";
      blocks.push(
        <ListTag
          key={blockKey++}
          className={`my-3 space-y-2 pl-5 text-[15px] leading-7 text-[#334155] ${
            isOrdered
              ? "list-decimal marker:font-medium marker:text-[#64748B]"
              : "list-disc marker:text-[#94A3B8]"
          }`}
        >
          {items.map((item, idx) => (
            <li key={idx}>
              <span>{renderInline(item.text)}</span>
              {item.subItems.length > 0 && (
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] text-[#475569] marker:text-[#CBD5E1]">
                  {item.subItems.map((sub, sIdx) => (
                    <li key={sIdx}>{renderInline(sub)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ListTag>
      );
      continue;
    }

    // Paragraph (collect contiguous lines until blank or block starter)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const nextTrim = lines[i].trim();
      if (
        !nextTrim ||
        nextTrim.startsWith("#") ||
        nextTrim.startsWith("```") ||
        nextTrim.startsWith(">") ||
        nextTrim.startsWith("|") ||
        /^---+$/.test(nextTrim) ||
        /^([-*]|\d+\.)\s+/.test(nextTrim)
      ) {
        break;
      }
      paraLines.push(nextTrim);
      i++;
    }

    blocks.push(
      <p key={blockKey++} className="text-[15px] leading-7 text-[#334155]">
        {paraLines.map((line, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && " "}
            {renderInline(line)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className="space-y-4">{blocks}</div>;
}
