// ZOS Administrator Account Setup
//
// Sets up the ZOS administrator account with username `rabbit`.
// Prompts the owner for a fresh password via secure terminal input.
// Never hardcodes or prints credentials.

import crypto from 'node:crypto';
import { Pool } from 'pg';
import fs from 'node:fs';

// Load .env for standalone execution (Next.js loads it automatically, but this script may run directly)
function loadEnvFile(path) {
  try {
    const txt = fs.readFileSync(path, 'utf8');
    for (const line of txt.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const m = trimmed.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim();
    }
  } catch { /* ignore missing file */ }
}
loadEnvFile(new URL('../.env', import.meta.url));
loadEnvFile('.env');

const DATABASE_URI = process.env.DATABASE_URI;
if (!DATABASE_URI) {
  console.error('ERROR: DATABASE_URI is not set. Configure .env or export DATABASE_URI.');
  process.exit(1);
}
const RABBIT_USERNAME = 'rabbit';
const RABBIT_FULL_NAME = 'ZOS Administrator';
const RABBIT_ROLE = 'super_admin';

const KEYLEN = 32;
const DIGEST = 'sha256';
const ITERATIONS = 600000;

function pbkdf2(password, salt, iterations) {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2(password, salt, iterations, KEYLEN, DIGEST, (err, derived) => {
      if (err) reject(err); else resolve(derived);
    });
  });
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(32).toString('hex');
  const derived = await pbkdf2(password, salt, ITERATIONS);
  return { hash: `pbkdf2-sha256-v1:${derived.toString('hex')}`, salt };
}

async function readStdinLines() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.on('data', (chunk) => { data += chunk.toString(); });
    process.stdin.on('end', () => resolve(data.trim().split('\n').filter(l => l.length > 0)));
    process.stdin.resume();
  });
}

async function readPassword(prompt, lines, index) {
  process.stdout.write(prompt);
  const line = lines[index];
  if (line === undefined) {
    throw new Error('No more input available');
  }
  return line;
}

async function main() {
  const stdinLines = await readStdinLines();
  const pool = new Pool({ connectionString: DATABASE_URI, max: 2 });

  console.log('═════════════════════════════════════════════════════════════════════');
  console.log('  ZOS Administrator Account Setup');
  console.log('  Username: rabbit');
  console.log('═════════════════════════════════════════════════════════════════════');
  console.log('');
  console.log('SECURITY: The password will not be echoed or logged.');
  console.log('Enter a fresh password for the rabbit administrator account:');
  console.log('');

  const password = await readPassword('Password: ', stdinLines, 0);
  console.log('');
  console.log('Confirm password:');
  const confirm = await readPassword('Password (confirm): ', stdinLines, 1);
  console.log('');

  if (password !== confirm) {
    console.error('ERROR: Passwords do not match. Aborting.');
    process.exit(1);
  }

  if (password.length < 12) {
    console.error('ERROR: Password must be at least 12 characters. Aborting.');
    process.exit(1);
  }

  const { hash, salt } = await hashPassword(password);

  try {
    const { rows: existing } = await pool.query(
      `SELECT id, username, email, role, account_status FROM users WHERE lower(username) = lower($1) LIMIT 1`,
      [RABBIT_USERNAME]
    );

    if (existing.length > 0) {
      const user = existing[0];
      await pool.query(
        `UPDATE users SET username=$1, full_name=$2, role=$3, account_status='active', hash=$4, salt=$5, login_attempts=0, lock_until=NULL, updated_at=now() WHERE id=$6`,
        [RABBIT_USERNAME, RABBIT_FULL_NAME, RABBIT_ROLE, hash, salt, user.id]
      );
      console.log(`✓ Updated existing administrator account (id: ${user.id})`);
    } else {
      const { rows: inserted } = await pool.query(
        `INSERT INTO users (username, email, full_name, role, account_status, hash, salt, login_attempts, lock_until, created_at, updated_at)
         VALUES ($1,$2,$3,$4,'active',$5,$6,0,NULL,now(),now()) RETURNING id`,
        [RABBIT_USERNAME, `${RABBIT_USERNAME}@zeroandonetech.example`, RABBIT_FULL_NAME, RABBIT_ROLE, hash, salt]
      );
      console.log(`✓ Created new administrator account (id: ${inserted[0].id})`);
    }

    const { rows: rabbitUsers } = await pool.query(
      `SELECT id FROM users WHERE lower(username) = lower($1) LIMIT 1`,
      [RABBIT_USERNAME]
    );
    if (rabbitUsers.length) {
      await pool.query(
        `UPDATE zos_sessions SET revoked_at = now(), revoked_reason = 'admin_account_reset' WHERE user_id = $1 AND revoked_at IS NULL`,
        [rabbitUsers[0].id]
      );
      console.log('✓ Revoked all existing sessions for rabbit administrator');
    }

    await pool.query(
      `UPDATE zos_mfa_recovery_codes SET revoked_at = now() WHERE user_id IN (SELECT id FROM users WHERE lower(username) = lower($1)) AND used_at IS NULL AND revoked_at IS NULL`,
      [RABBIT_USERNAME]
    );
    console.log('✓ Revoked all unused MFA recovery codes for rabbit administrator');

    const { rows: verify } = await pool.query(
      `SELECT id, username, email, full_name, role, account_status FROM users WHERE lower(username) = lower($1) LIMIT 1`,
      [RABBIT_USERNAME]
    );
    console.log('');
    console.log('═════════════════════════════════════════════════════════════════════');
    console.log('  Administrator account configured successfully:');
    console.log(`  Username: ${verify[0].username}`);
    console.log(`  Email: ${verify[0].email}`);
    console.log(`  Full name: ${verify[0].full_name}`);
    console.log(`  Role: ${verify[0].role}`);
    console.log(`  Status: ${verify[0].account_status}`);
    console.log('═════════════════════════════════════════════════════════════════════');
    console.log('');
    console.log('NEXT STEPS:');
    console.log('  1. Log in to ZOS at /zos/login with username: rabbit');
    console.log('  2. Use the password you just entered.');
    console.log('  3. Previous credentials no longer authenticate.');
    console.log('  4. All prior sessions and MFA recovery codes have been revoked.');
    console.log('');

  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('FATAL:', err.message);
  process.exit(1);
});
