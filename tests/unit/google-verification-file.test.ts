import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const verificationFiles = [
  {
    filename: 'google54f15fe7ecf0e28d.html',
    contents: 'google-site-verification: google54f15fe7ecf0e28d.html',
  },
  {
    filename: 'google94d66a2c23e6a012.html',
    contents: 'google-site-verification: google94d66a2c23e6a012.html',
  },
];

describe('Google Search Console verification files', () => {
  it.each(verificationFiles)(
    'keeps the original filename and exact contents for $filename',
    ({ filename, contents: expectedContents }) => {
      const verificationPath = path.join(process.cwd(), 'public', filename);
      const contents = readFileSync(verificationPath, 'utf8');

      expect(contents).toBe(expectedContents);
      expect(Buffer.byteLength(contents, 'utf8')).toBe(53);
    },
  );
});
