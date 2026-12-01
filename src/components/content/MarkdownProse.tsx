import React from 'react';

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-ivory">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownProse({
  content,
  className = '',
}: {
  content?: string | null;
  className?: string;
}) {
  if (!content) return null;

  const blocks = content.split(/\n\n+/);

  return (
    <div className={`space-y-5 text-base leading-relaxed text-ivory/85 ${className}`}>
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('## ')) {
          return (
            <h2
              key={index}
              className="pt-4 font-heading text-2xl text-champagne"
            >
              {trimmed.slice(3)}
            </h2>
          );
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h3
              key={index}
              className="pt-2 font-heading text-xl text-ivory"
            >
              {trimmed.slice(4)}
            </h3>
          );
        }

        const lines = trimmed.split('\n');
        const isBulletList = lines.every((l) => l.trim().startsWith('- ') || /^\d+\.\s/.test(l.trim()));

        if (isBulletList) {
          return (
            <ul key={index} className="space-y-2.5 border-l border-gold/25 pl-5">
              {lines.map((line, i) => {
                const clean = line.trim().replace(/^(-\s+|\d+\.\s+)/, '');
                return (
                  <li key={i} className="text-ivory/85">
                    {renderInlineFormatting(clean)}
                  </li>
                );
              })}
            </ul>
          );
        }

        return (
          <p key={index}>{renderInlineFormatting(trimmed)}</p>
        );
      })}
    </div>
  );
}
