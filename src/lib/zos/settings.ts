import { zosQuery } from './db';

export const SETTING_KEYS = [
  'organization_name',
  'support_email',
  'public_site_url',
  'session_ttl_hours',
  'password_min_length',
  'audit_retention_days',
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];

const DEFAULTS: Record<SettingKey, string> = {
  organization_name: 'ZERO & ONE',
  support_email: '',
  public_site_url: '',
  session_ttl_hours: '12',
  password_min_length: '12',
  audit_retention_days: '365',
};

let ready = false;
export async function ensureSettingsTable() {
  if (ready) return;
  await zosQuery(`
    CREATE TABLE IF NOT EXISTS zos_settings (
      key text PRIMARY KEY,
      value text NOT NULL,
      updated_by integer REFERENCES users(id) ON DELETE SET NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);
  ready = true;
}

export async function getSettings(): Promise<Record<SettingKey, string>> {
  await ensureSettingsTable();
  const result = { ...DEFAULTS };
  try {
    const r = await zosQuery<{ key: string; value: string }>(`SELECT key, value FROM zos_settings`);
    for (const row of r.rows) {
      if ((SETTING_KEYS as readonly string[]).includes(row.key)) {
        result[row.key as SettingKey] = String(row.value);
      }
    }
  } catch { /* defaults */ }
  return result;
}

export async function getSetting(key: SettingKey): Promise<string> {
  try {
    await ensureSettingsTable();
    const r = await zosQuery<{ value: string }>(`SELECT value FROM zos_settings WHERE key=$1 LIMIT 1`, [key]);
    return r.rows[0]?.value ?? DEFAULTS[key];
  } catch {
    return DEFAULTS[key];
  }
}

export async function getNumericSetting(key: Extract<SettingKey, 'session_ttl_hours' | 'password_min_length' | 'audit_retention_days'>, fallback: number): Promise<number> {
  const raw = Number(await getSetting(key));
  return Number.isFinite(raw) && raw > 0 ? raw : fallback;
}

export async function updateSettings(input: Record<string, unknown>, actorId?: number): Promise<Record<SettingKey, string>> {
  await ensureSettingsTable();
  for (const key of SETTING_KEYS) {
    if (!(key in input)) continue;
    let value = String(input[key] ?? '').trim();
    if (key === 'session_ttl_hours') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 168) throw new Error('Session lifetime must be between 1 and 168 hours.');
      value = String(n);
    }
    if (key === 'password_min_length') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 8 || n > 128) throw new Error('Password minimum length must be between 8 and 128.');
      value = String(n);
    }
    if (key === 'audit_retention_days') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 30 || n > 3650) throw new Error('Audit retention must be between 30 and 3650 days.');
      value = String(n);
    }
    if (key === 'support_email' && value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      throw new Error('Support email is not valid.');
    }
    if (key === 'public_site_url' && value) {
      try {
        const url = new URL(value);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('bad');
      } catch {
        throw new Error('Public site URL must be an absolute http(s) URL.');
      }
    }
    await zosQuery(
      `INSERT INTO zos_settings (key, value, updated_by, updated_at) VALUES ($1,$2,$3,now())
       ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_by=EXCLUDED.updated_by, updated_at=now()`,
      [key, value, actorId ?? null],
    );
  }
  return getSettings();
}

export function getSettingsDefaults(): Record<SettingKey, string> {
  return { ...DEFAULTS };
}
