import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Google Search Console verification file', () => {
  it('keeps the original filename and exact contents in public/', () => {
    const verificationPath = path.join(
      process.cwd(),
      'public',
      'google54f15fe7ecf0e28d.html',
    );
    const contents = readFileSync(verificationPath, 'utf8');

    expect(contents).toBe(
      'google-site-verification: google54f15fe7ecf0e28d.html',
    );
    expect(Buffer.byteLength(contents, 'utf8')).toBe(53);
  });
});
