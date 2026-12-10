export interface ZosConfig {
  nodeEnv: string;
  databaseConfigured: boolean;
  mfaEncryptionConfigured: boolean;
  remoteDbOverride: boolean;
  publicSiteUrl: string | null;
}

export function getZosConfig(): ZosConfig {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    databaseConfigured: Boolean(process.env.DATABASE_URI),
    mfaEncryptionConfigured: Boolean(process.env.MFA_ENCRYPTION_KEY && process.env.MFA_ENCRYPTION_KEY.length >= 16),
    remoteDbOverride: process.env.ZOS_ALLOW_REMOTE_DB === '1',
    publicSiteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
  };
}

export function validateZosConfigForRuntime() {
  const config = getZosConfig();
  const errors: string[] = [];
  if (!config.databaseConfigured) errors.push('DATABASE_URI is required.');
  if (!config.mfaEncryptionConfigured) errors.push('MFA_ENCRYPTION_KEY is required and must be at least 16 characters.');
  return { ok: errors.length === 0, errors, config };
}
