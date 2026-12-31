import { Instagram, Linkedin, Youtube } from 'lucide-react';

export interface SocialLinkItem {
  platform: string;
  url: string;
  label?: string;
}

/**
 * Official social profiles rendered as accessible external links.
 * Only concrete profile URLs from site settings are passed in.
 */
export function SocialLinks({
  links,
  size = 'md',
  className = '',
}: {
  links: SocialLinkItem[];
  size?: 'sm' | 'md';
  className?: string;
}) {
  if (!links.length) return null;

  const buttonSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {links.map((link) => (
        <a
          key={link.platform}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label || link.platform}
          title={link.label || link.platform}
          className={`inline-flex ${buttonSize} items-center justify-center rounded-full border border-gold/30 text-muted transition-all duration-300 hover:-translate-y-0.5 hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight`}
        >
          {link.platform === 'instagram' && <Instagram className={iconSize} aria-hidden="true" />}
          {link.platform === 'linkedin' && <Linkedin className={iconSize} aria-hidden="true" />}
          {link.platform === 'youtube' && <Youtube className={iconSize} aria-hidden="true" />}
          {link.platform === 'x' && (
            <svg className={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.244 2.25h3.055l-6.67 7.62 7.845 10.37H16.12l-4.69-6.14-5.36 6.14H3.02l7.13-8.15L2.607 2.25h6.415l4.24 5.61 4.982-5.61zm-1.07 16.09h1.69L8.91 4.01H7.09l10.084 14.33z" />
            </svg>
          )}
          {!['instagram', 'linkedin', 'youtube', 'x'].includes(link.platform) && (
            <span className="font-mono text-[10px] uppercase">{link.label || link.platform}</span>
          )}
        </a>
      ))}
    </div>
  );
}
