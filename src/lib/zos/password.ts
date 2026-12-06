import crypto from 'node:crypto';

const KEYLEN = 32;
const DIGEST = 'sha256';

function pbkdf2(password: string, salt: string, iterations: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2(password, salt, iterations, KEYLEN, DIGEST, (err, derived) => {
      if (err) reject(err); else resolve(derived);
    });
  });
}

export async function verifyPasswordHash(password: string, storedHash: string, salt: string): Promise<boolean> {
  // Stored format: pbkdf2-sha256-v1:<hex> (600000) or pbkdf2-sha256-100k-v1:<hex> (100000) or legacy raw hex (25000, keylen 512)
  let iterations = 25000;
  let keyLen = 512;
  let expectedHex = storedHash;
  if (storedHash.startsWith('pbkdf2-sha256-v1:')) {
    iterations = 600000; keyLen = 32; expectedHex = storedHash.slice('pbkdf2-sha256-v1:'.length);
  } else if (storedHash.startsWith('pbkdf2-sha256-100k-v1:')) {
    iterations = 100000; keyLen = 32; expectedHex = storedHash.slice('pbkdf2-sha256-100k-v1:'.length);
  }
  const derived: Buffer = await new Promise((resolve, reject) => {
    crypto.pbkdf2(password, salt, iterations, keyLen, DIGEST, (err, out) => err ? reject(err) : resolve(out));
  });
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export async function hashPassword(password: string, iterations: 100000 | 600000 = 600000): Promise<{ hash: string; salt: string }> {
  const salt = crypto.randomBytes(32).toString('hex');
  const derived = await pbkdf2(password, salt, iterations);
  const prefix = iterations === 100000 ? 'pbkdf2-sha256-100k-v1:' : 'pbkdf2-sha256-v1:';
  return { hash: prefix + derived.toString('hex'), salt };
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function sha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}
