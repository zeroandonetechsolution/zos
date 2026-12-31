import { describe, expect, it } from 'vitest';
import {
  filterInstitutionalSocialLinks,
  isInstitutionalSocialProfileUrl,
} from '@/lib/social-links';
import { getSiteSettings } from '@/lib/site-content';

describe('institutional social link filtering', () => {
  it('rejects platform homepage placeholders and non-https values', () => {
    expect(isInstitutionalSocialProfileUrl('https://www.linkedin.com')).toBe(false);
    expect(isInstitutionalSocialProfileUrl('https://www.linkedin.com/')).toBe(false);
    expect(isInstitutionalSocialProfileUrl('https://x.com')).toBe(false);
    expect(isInstitutionalSocialProfileUrl('https://www.youtube.com/')).toBe(false);
    expect(isInstitutionalSocialProfileUrl('http://www.linkedin.com/company/zero-and-one')).toBe(
      false,
    );
    expect(isInstitutionalSocialProfileUrl('not a url')).toBe(false);
  });

  it('accepts concrete https profile URLs', () => {
    expect(
      isInstitutionalSocialProfileUrl('https://www.linkedin.com/company/zero-and-one'),
    ).toBe(true);
    expect(isInstitutionalSocialProfileUrl('https://x.com/zeroandonetech')).toBe(true);
    expect(
      isInstitutionalSocialProfileUrl('https://www.youtube.com/@zeroandonetech'),
    ).toBe(true);
  });

  it('filters mixed lists to verified-shape profile URLs only', () => {
    const links = [
      { platform: 'linkedin', url: 'https://www.linkedin.com', label: 'LinkedIn' },
      { platform: 'x', url: 'https://x.com', label: 'X' },
      {
        platform: 'linkedin',
        url: 'https://www.linkedin.com/company/zero-and-one',
        label: 'LinkedIn',
      },
    ];
    expect(filterInstitutionalSocialLinks(links)).toEqual([
      {
        platform: 'linkedin',
        url: 'https://www.linkedin.com/company/zero-and-one',
        label: 'LinkedIn',
      },
    ]);
  });

  it('exposes the verified official social profiles from site settings', async () => {
    const settings = await getSiteSettings();
    expect(settings.socialLinks).toEqual([
      {
        platform: 'instagram',
        url: 'https://www.instagram.com/zos_itwing/',
        label: 'Instagram',
      },
      {
        platform: 'youtube',
        url: 'https://www.youtube.com/@zos_itwing',
        label: 'YouTube',
      },
      {
        platform: 'x',
        url: 'https://x.com/zos_itwing',
        label: 'X (Twitter)',
      },
    ]);
  });

  it('exposes the official company contact channels from site settings', async () => {
    const settings = await getSiteSettings();
    expect(settings.contactEmail).toBe('info@zeroandonetechsolution.com');
    expect(settings.contactPhone).toBe('+91 9514518197');
  });
});
