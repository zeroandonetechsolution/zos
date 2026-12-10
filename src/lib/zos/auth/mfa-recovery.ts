import crypto from 'node:crypto';
import { zosQuery } from '../database/db';

function hashCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function normalize(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw = crypto.randomBytes(5).toString('hex').toUpperCase(); // 10 chars
    codes.push(`${raw.slice(0,5)}-${raw.slice(5,10)}`);
  }
  return codes;
}

export async function replaceRecoveryCodes(userId: number): Promise<string[]> {
  const codes = generateRecoveryCodes(8);
  await zosQuery(`UPDATE zos_mfa_recovery_codes SET revoked_at=now() WHERE user_id=$1 AND used_at IS NULL AND revoked_at IS NULL`, [userId]);
  for (const code of codes) {
    await zosQuery(`INSERT INTO zos_mfa_recovery_codes (user_id, code_hash) VALUES ($1,$2)`, [userId, hashCode(normalize(code))]);
  }
  return codes;
}

export async function consumeRecoveryCode(userId: number, code: string, ip: string | null): Promise<boolean> {
  const codeHash = hashCode(normalize(code));
  const res = await zosQuery<{ id: number }>(
    `UPDATE zos_mfa_recovery_codes SET used_at=now(), used_ip=$3
     WHERE id = (
       SELECT id FROM zos_mfa_recovery_codes
       WHERE user_id=$1 AND code_hash=$2 AND used_at IS NULL AND revoked_at IS NULL
       ORDER BY created_at ASC LIMIT 1
     )
     RETURNING id`,
    [userId, codeHash, ip],
  );
  return (res.rows[0] as { id: number } | undefined)?.id != null;
}

export async function countRemainingRecoveryCodes(userId: number): Promise<number> {
  const res = await zosQuery<{ c: number }>(`SELECT COUNT(*)::int as c FROM zos_mfa_recovery_codes WHERE user_id=$1 AND used_at IS NULL AND revoked_at IS NULL`, [userId]);
  return Number((res.rows[0] as { c: number } | undefined)?.c ?? 0);
}
