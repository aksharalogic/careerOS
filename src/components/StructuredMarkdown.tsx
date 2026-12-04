import { memo, useMemo } from "react";
import {
  parseMarkdownBlocks,
  type InlineToken,
  type MarkdownBlock,
} from "../lib/markdownParser";

interface StructuredMarkdownProps {
  content: string;
  tone?: "default" | "inverse";
  className?: string;
}

function renderTokens(tokens: InlineToken[], tone: "default" | "inverse") {
  return tokens.map((token, idx) => {
    if (token.type === "bold") {
      return (
        <strong
          key={idx}
          className={`font-semibold ${
            tone === "inverse" ? "text-white" : "text-[var(--text-primary)]"
          }`}
        >
          {token.value}
        </strong>
      );
    }
    if (token.type === "code") {
      return (
        <code
          key={idx}
          className={`px-1.5 py-0.5 rounded font-mono text-[0.85em] ${
            tone === "inverse"
              ? "bg-white/15 text-white"
              : "bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
          }`}
        >
          {token.value}
        </code>
      );
    }
    return <span key={idx}>{token.value}</span>;
  });
}

function renderBlock(
  block: MarkdownBlock,
  idx: number,
  tone: "default" | "inverse"
) {
  const primaryText =
    tone === "inverse" ? "text-[#F5F3ED]" : "text-[var(--text-primary)]";
  const secondaryText =
    tone === "inverse" ? "text-[#E4E1D6]" : "text-[var(--text-secondary)]";

  switch (block.type) {
    case "heading": {
      const sizeClass =
        block.level <= 2
          ? "text-sm font-bold pt-1"
          : "text-xs font-bold uppercase tracking-wide pt-1";
      return (
        <h4 key={idx} className={`${sizeClass} ${primaryText}`}>
          {renderTokens(block.tokens, tone)}
        </h4>
      );
    }

    case "paragraph":
      return (
        <p key={idx} className={`leading-relaxed ${primaryText}`}>
          {renderTokens(block.tokens, tone)}
        </p>
      );

    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          key={idx}
          className={`${
            block.ordered ? "list-decimal" : "list-disc"
          } pl-4 space-y-1 ${primaryText}`}
        >
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx} className="leading-relaxed">
              {renderTokens(item, tone)}
            </li>
          ))}
        </Tag>
      );
    }

    case "code":
      return (
        <pre
          key={idx}
          className="p-3 rounded-md bg-[#141923] text-[#F2EFE7] font-mono text-xs overflow-x-auto leading-relaxed"
        >
          <code>{block.code}</code>
        </pre>
      );

    case "table":
      return (
        <div
          key={idx}
          className={`overflow-x-auto rounded-md border ${
            tone === "inverse"
              ? "border-white/20"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          }`}
        >
          <table className="w-full text-left text-xs border-collapse tabular-nums">
            <thead>
              <tr
                className={
                  tone === "inverse"
                    ? "border-b border-white/20 bg-white/10"
                    : "border-b border-[var(--border-hairline)] bg-[var(--bg-stone)]"
                }
              >
                {block.headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    className={`py-2 px-3 font-semibold whitespace-nowrap ${primaryText}`}
                  >
                    {renderTokens(header, tone)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody
              className={
                tone === "inverse"
                  ? "divide-y divide-white/15"
                  : "divide-y divide-[var(--border-hairline)]"
              }
            >
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className={`py-2 px-3 align-top ${secondaryText}`}>
                      {renderTokens(cell, tone)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export const StructuredMarkdown = memo(function StructuredMarkdown({
  content,
  tone = "default",
  className = "",
}: StructuredMarkdownProps) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  if (blocks.length === 0) return null;

  return (
    <div className={`space-y-2.5 text-sm ${className}`}>
      {blocks.map((block, idx) => renderBlock(block, idx, tone))}
    </div>
  );
});
