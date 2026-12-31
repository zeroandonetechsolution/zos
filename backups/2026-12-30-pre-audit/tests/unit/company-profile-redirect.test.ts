import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ permanentRedirect: vi.fn() }));

vi.mock('next/navigation', () => ({
  permanentRedirect: mocks.permanentRedirect,
  notFound: vi.fn(),
}));

import CompanyProfileRedirect from '@/app/(frontend)/company-profile/page';

describe('company profile redirect', () => {
  it('uses a permanent redirect to the official company profile page', () => {
    mocks.permanentRedirect.mockClear();
    CompanyProfileRedirect();
    expect(mocks.permanentRedirect).toHaveBeenCalledTimes(1);
    expect(mocks.permanentRedirect).toHaveBeenCalledWith('/about/company-profile');
  });
});
