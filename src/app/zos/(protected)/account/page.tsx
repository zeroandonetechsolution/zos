import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { zosQuery } from '@/lib/zos/db';
import { AccountSecurityPanel } from '@/components/control-room/AccountSecurityPanel';

export const dynamic = 'force-dynamic';

export default async function ZosAccountPage() {
  const session = await getControlRoomSession(await headers());
  if (!session) redirect('/zos/login?next=/zos/account');

  const row = (await zosQuery<{ mfa_enabled: boolean }>(
    `SELECT COALESCE(mfa_enabled,false) AS mfa_enabled FROM users WHERE id=$1 LIMIT 1`,
    [session.user.id],
  ).catch(() => null))?.rows[0];

  return (
    <AccountSecurityPanel
      initialMfaEnabled={Boolean(row?.mfa_enabled ?? session.user.mfaEnabled)}
      email={session.user.email}
      role={session.role ?? 'unassigned'}
    />
  );
}
