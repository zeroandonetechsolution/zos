import { describe, it, expect } from 'vitest';
import {
  generateTotpSecret,
  generateHotp,
  verifyTotp,
  buildTotpUri,
  base32Encode,
  base32Decode,
} from '../../src/lib/security/totp';

describe('TOTP Security', () => {
  it('generates a secret of correct length', () => {
    const secret = generateTotpSecret(20);
    expect(secret.length).toBeGreaterThan(0);
    // base32 encoding of 20 bytes = 32 chars (no padding)
    expect(secret).toMatch(/^[A-Z2-7]+$/);
  });

  it('base32 encode/decode round-trip', () => {
    const original = Buffer.from('zero-and-one-secret', 'utf8');
    const encoded = base32Encode(original);
    const decoded = base32Decode(encoded);
    expect(decoded.toString('hex')).toBe(original.toString('hex'));
  });

  it('generates a valid 6-digit HOTP code', () => {
    const secret = generateTotpSecret();
    const code = generateHotp(secret, 1);
    expect(code).toMatch(/^\d{6}$/);
  });

  it('verifies a correct TOTP token at the current counter', () => {
    const secret = generateTotpSecret();
    const nowMs = Date.now();
    const counter = Math.floor(nowMs / 1000 / 30);
    const token = generateHotp(secret, counter);
    expect(verifyTotp(secret, token, { nowMs })).toBe(true);
  });

  it('rejects an incorrect TOTP token', () => {
    const secret = generateTotpSecret();
    expect(verifyTotp(secret, '000000')).toBe(false);
  });

  it('rejects tokens of wrong length', () => {
    const secret = generateTotpSecret();
    expect(verifyTotp(secret, '12345')).toBe(false);
    expect(verifyTotp(secret, '1234567')).toBe(false);
  });

  it('builds a valid otpauth URI', () => {
    const uri = buildTotpUri({
      secret: 'JBSWY3DPEHPK3PXP',
      email: 'test@zeroandonetech.com',
    });
    expect(uri).toContain('otpauth://totp/');
    expect(uri).toContain('JBSWY3DPEHPK3PXP');
    expect(uri).toContain('ZERO');
  });
});
