import Link from 'next/link';

export const ABOUT_SECTION_LINKS = [
  { label: 'About ZERO & ONE', href: '/about' },
  { label: 'Our Story', href: '/about/our-story' },
  { label: 'Vision & Mission', href: '/about/vision-and-mission' },
  { label: 'Core Values', href: '/about/values' },
  { label: 'Leadership', href: '/about/leadership' },
  { label: 'Company Profile', href: '/about/company-profile' },
] as const;

export function AboutSectionNav({
  activePath,
  className = '',
}: {
  activePath?: string | null;
  className?: string;
}) {
  return (
    <nav
      aria-label="Corporate Section Navigation"
      className={`flex flex-wrap gap-2 border-t border-gold/20 pt-6 ${className}`}
    >
      {ABOUT_SECTION_LINKS.map((link) => {
        const active = activePath === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={`rounded-full border px-4 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight ${
              active
                ? 'border-gold bg-gold text-midnight font-medium'
                : 'border-gold/25 text-ivory/80 hover:border-gold hover:text-champagne'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
