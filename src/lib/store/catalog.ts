export const STORE_TIERS = ['individual', 'institution', 'enterprise'] as const;

export type StoreTier = (typeof STORE_TIERS)[number];

export const STORE_TIER_META: Record<
  StoreTier,
  { label: string; eyebrow: string; description: string }
> = {
  individual: {
    label: 'Individual',
    eyebrow: 'Individual License',
    description:
      'Online payment via Razorpay. Your purchase and available download appear in your ZOS account library.',
  },
  institution: {
    label: 'Institution',
    eyebrow: 'Institution License',
    description:
      'Institutional licensing is arranged through the ZERO & ONE institutional desk.',
  },
  enterprise: {
    label: 'Enterprise',
    eyebrow: 'Enterprise License',
    description:
      'Enterprise licensing is arranged through the ZERO & ONE institutional desk.',
  },
};

export const STORE_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'] as const;
export type StoreCurrency = (typeof STORE_CURRENCIES)[number];

export function normalizeStoreCurrency(value: unknown): StoreCurrency {
  const upper = String(value ?? 'INR').trim().toUpperCase();
  return (STORE_CURRENCIES as readonly string[]).includes(upper)
    ? (upper as StoreCurrency)
    : 'INR';
}

export function formatStorePrice(
  amountMinor: number | null | undefined,
  currency: string,
): string | null {
  if (!Number.isFinite(amountMinor) || !amountMinor || amountMinor <= 0) return null;
  const major = amountMinor / 100;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: Number.isInteger(major) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
}

export function formatProductStatus(status?: string | null): string {
  switch (status) {
    case 'research':
      return 'Research';
    case 'in_development':
      return 'In Development';
    case 'beta':
      return 'Beta';
    case 'released':
      return 'Released';
    case 'discontinued':
      return 'Discontinued';
    default:
      return 'In Development';
  }
}

export function getStoreProductArtwork(slug: string): string {
  if (slug === 'miracle-lamp') return '/images/miracle-lamp-visual.jpg';
  return '/images/hero-scene.jpg';
}
