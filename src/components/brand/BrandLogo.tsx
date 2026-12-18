import Link from 'next/link';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked';
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({
  variant = 'horizontal',
  href = '/',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const markSizes = {
    sm: 'h-8 w-auto',
    md: 'h-10 w-auto',
    lg: 'h-12 w-auto',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl',
  };

  const inner =
    variant === 'stacked' ? (
      <div className={`inline-flex flex-col items-center ${className}`}>
        <div className="rounded-xl border border-gold/25 bg-ivory/95 p-3 shadow-lg">
          <img
            src="/brand/zero-and-one-logo-tight.png"
            alt="ZERO & ONE Tech Solution Private Limited logo"
            width={362}
            height={335}
            loading="eager"
            decoding="async"
            className="h-28 w-auto object-contain"
          />
        </div>
      </div>
    ) : (
      <div className={`inline-flex shrink-0 items-center gap-2.5 sm:gap-3 ${className}`}>
        <img
          src="/brand/zero-and-one-mark.png"
          alt="ZERO & ONE Emblem"
          width={317}
          height={230}
          loading="eager"
          decoding="async"
          className={`${markSizes[size]} shrink-0 object-contain`}
        />
        <div className="flex flex-col leading-none">
          <span
            className={`whitespace-nowrap font-heading font-semibold tracking-[0.06em] ${titleSizes[size]}`}
          >
            <span className="text-[#2E86C1]">ZERO</span>{' '}
            <span className="text-gold">&amp;</span>{' '}
            <span className="text-emerald">ONE</span>
          </span>
          <span className="mt-1 whitespace-nowrap font-mono text-[8px] tracking-[0.16em] text-gold/90 uppercase sm:text-[9px] sm:tracking-[0.21em]">
            TECH SOLUTION PRIVATE LIMITED
          </span>
        </div>
      </div>
    );

  if (!href) return inner;

  return (
    <Link
      href={href}
      aria-label="ZERO & ONE — Home"
      className="group inline-flex shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne rounded-sm"
    >
      {inner}
    </Link>
  );
}
