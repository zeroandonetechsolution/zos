import { describe, expect, it } from 'vitest';
import { getSafeControlRoomRedirect } from '@/lib/control-room/safe-redirect';

describe('safe redirect', () => {
  it('allows internal zos paths and maps legacy control-room paths', () => {
    expect(getSafeControlRoomRedirect('/zos/dashboard')).toBe('/zos/dashboard');
    expect(getSafeControlRoomRedirect('/control-room/dashboard')).toBe('/zos/dashboard');
  });
  it('rejects external/invalid paths', () => {
    expect(getSafeControlRoomRedirect('https://evil.com')).toBe('/zos/dashboard');
    expect(getSafeControlRoomRedirect('//evil.com')).toBe('/zos/dashboard');
    expect(getSafeControlRoomRedirect('/admin')).toBe('/zos/dashboard');
    expect(getSafeControlRoomRedirect(null)).toBe('/zos/dashboard');
  });
});
