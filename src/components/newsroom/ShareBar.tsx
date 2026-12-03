'use client';

import { useEffect, useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';

interface ShareBarProps {
  title: string;
  urlPath: string;
}

export function ShareBar({ title, urlPath }: ShareBarProps) {
  const [copied, setCopied] = useState(false);
  // origin is unknown during SSR; resolve after mount to avoid hydration mismatch
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const getFullUrl = () => {
    const base = origin || (typeof window !== 'undefined' ? window.location.origin : '');
    return `${base}${urlPath}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getFullUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  // render-stable URL: server + first client render match; origin added after mount
  const encodedUrl = encodeURIComponent(origin ? `${origin}${urlPath}` : urlPath);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <Share2 className="h-3.5 w-3.5 text-gold" />
        Share
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-midnight/70 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ivory/85 transition-colors hover:border-champagne hover:text-champagne"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-teal" />
            <span className="text-teal">Copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5 text-gold" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center rounded-full border border-gold/25 bg-midnight/70 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ivory/80 transition-colors hover:border-champagne hover:text-champagne"
      >
        LinkedIn
      </a>

      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center rounded-full border border-gold/25 bg-midnight/70 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ivory/80 transition-colors hover:border-champagne hover:text-champagne"
      >
        X
      </a>
    </div>
  );
}
