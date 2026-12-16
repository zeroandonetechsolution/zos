import React from 'react';
import Link from 'next/link';

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-ivory">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const internal = href.startsWith('/') || href.startsWith('#');
      const linkClass =
        'font-medium text-champagne underline decoration-gold/40 underline-offset-4 transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne';
      if (internal) {
        return (
          <Link key={idx} href={href} className={linkClass}>
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {label}
        </a>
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
    <div
      className={`space-y-6 text-[0.975rem] leading-[1.85] text-ivory/85 sm:text-base ${className}`}
    >
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed === '---' || trimmed === '***') {
          return <hr key={index} className="editorial-rule my-10" />;
        }

        const lines = trimmed.split('\n').map((line) => line.trim()).filter(Boolean);

        if (lines[0]?.startsWith('## ')) {
          const [heading, ...rest] = lines;
          return (
            <div key={index} className="space-y-4 pt-4 first:pt-0">
              <span
                aria-hidden="true"
                className="block h-px w-10 bg-gold/50"
              />
              <h2 className="font-display text-[1.75rem] font-normal leading-tight tracking-[-0.015em] text-champagne sm:text-[2rem]">
                {renderInlineFormatting(heading.slice(3))}
              </h2>
              {rest.length > 0 && (
                <p className="text-ivory/85">
                  {renderInlineFormatting(rest.join(' '))}
                </p>
              )}
            </div>
          );
        }

        if (lines[0]?.startsWith('### ')) {
          const [heading, ...rest] = lines;
          return (
            <div key={index} className="space-y-3 pt-2">
              <h3 className="font-display text-2xl font-normal text-ivory">
                {renderInlineFormatting(heading.slice(4))}
              </h3>
              {rest.length > 0 && (
                <p className="text-ivory/85">
                  {renderInlineFormatting(rest.join(' '))}
                </p>
              )}
            </div>
          );
        }

        const isBulletList = lines.every((l) => l.startsWith('- '));
        const isOrderedList = lines.every((l) => /^\d+\.\s/.test(l));

        if (isBulletList) {
          return (
            <ul key={index} className="space-y-3 border-l border-gold/25 pl-5">
              {lines.map((line, i) => (
                <li key={i} className="pl-1 text-ivory/85 marker:text-gold/70">
                  {renderInlineFormatting(line.replace(/^-\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }

        if (isOrderedList) {
          return (
            <ol
              key={index}
              className="space-y-4 border-l border-gold/25 pl-5 marker:font-mono marker:text-xs marker:text-gold"
            >
              {lines.map((line, i) => (
                <li key={i} className="pl-2 text-ivory/85">
                  {renderInlineFormatting(line.replace(/^\d+\.\s+/, ''))}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={index} className="text-ivory/85">
            {renderInlineFormatting(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
