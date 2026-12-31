import { describe, it, expect } from 'vitest';
import { sanitizePlainText, sanitizeSlug, isValidHttpUrl } from '../../src/lib/security/sanitize';

describe('Input Sanitization', () => {
  describe('sanitizePlainText', () => {
    it('strips HTML tags', () => {
      const result = sanitizePlainText('<script>alert("xss")</script>Hello');
      expect(result).not.toContain('<script>');
      expect(result).toContain('Hello');
    });

    it('respects maxLength', () => {
      const long = 'a'.repeat(500);
      expect(sanitizePlainText(long, 100)).toHaveLength(100);
    });

    it('strips null bytes', () => {
      const result = sanitizePlainText('hello\u0000world');
      expect(result).toBe('helloworld');
    });

    it('trims whitespace', () => {
      expect(sanitizePlainText('  hello  ')).toBe('hello');
    });
  });

  describe('sanitizeSlug', () => {
    it('lowercases and replaces spaces with hyphens', () => {
      expect(sanitizeSlug('Hello World')).toBe('hello-world');
    });

    it('removes special characters', () => {
      expect(sanitizeSlug('Hello & World!')).toBe('hello-world');
    });

    it('trims leading and trailing hyphens', () => {
      expect(sanitizeSlug('--hello--')).toBe('hello');
    });

    it('respects max length', () => {
      const long = 'a-'.repeat(100);
      expect(sanitizeSlug(long).length).toBeLessThanOrEqual(120);
    });
  });

  describe('isValidHttpUrl', () => {
    it('accepts relative paths', () => {
      expect(isValidHttpUrl('/products/miracle-lamp')).toBe(true);
    });

    it('accepts https URLs', () => {
      expect(isValidHttpUrl('https://zeroandonetech.com')).toBe(true);
    });

    it('rejects javascript: protocol', () => {
      expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    });

    it('rejects data: URIs', () => {
      expect(isValidHttpUrl('data:text/html,<script>')).toBe(false);
    });

    it('rejects empty strings', () => {
      expect(isValidHttpUrl('')).toBe(false);
    });
  });
});
