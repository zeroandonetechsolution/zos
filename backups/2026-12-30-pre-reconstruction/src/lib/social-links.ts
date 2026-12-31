export interface SiteSocialLink {
  platform: string;
  url: string;
  label?: string;
}

/**
 * Guard against placeholder social URLs (platform homepages such as
 * `https://www.linkedin.com`, `https://x.com`, `https://www.youtube.com`) being
 * rendered as if they were verified official profiles. Only concrete https
 * profile URLs with a non-root path are accepted.
 */
export function isInstitutionalSocialProfileUrl(raw: string | undefined | null): boolean {
  if (!raw) return false;
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) return false;
  const path = parsed.pathname.replace(/\/+$/, '');
  return path.length > 0;
}

export function filterInstitutionalSocialLinks<T extends SiteSocialLink>(links: T[]): T[] {
  return links.filter((link) => isInstitutionalSocialProfileUrl(link.url));
}
