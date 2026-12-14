"use client";

import React from "react";

/** Safe pure-React markdown renderer (no dangerouslySetInnerHTML, unescapes \\$ currency cleanly). */
export function SafeMarkdown({ content }: { content: string }) {
  const blocks = content.replace(/\\\$/g, "$").split(/\n\n+/);

  return (
    <div className="space-y-4 text-[17px] leading-7 text-stone-800">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={idx} className="pt-2 text-xl font-semibold text-stone-900">
              {trimmed.slice(4)}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={idx} className="pt-3 text-2xl font-bold text-stone-900">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.split("\n").every((l) => l.trim().startsWith("- ") || /^\d+\.\s/.test(l.trim()))) {
          const items = trimmed.split("\n").map((l) => l.trim().replace(/^(- |\d+\.\s)/, ""));
          return (
            <ul key={idx} className="list-disc space-y-1.5 pl-6">
              {items.map((item, j) => (
                <li key={j}>{renderInlineBold(item)}</li>
              ))}
            </ul>
          );
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={idx} className="font-semibold text-stone-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}
