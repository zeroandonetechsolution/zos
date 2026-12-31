import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { ZosShell } from '@/components/control-room/ZosShell';
import { MfaGate } from '@/components/control-room/MfaGate';

export const dynamic = 'force-dynamic';

export default async function ZosProtectedLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const session = await getControlRoomSession(h);
  if (!session) redirect('/zos/login');
  if (session.requiresMfa) return <MfaGate email={session.user.email} />;
  return <ZosShell session={session}>{children}</ZosShell>;
}
