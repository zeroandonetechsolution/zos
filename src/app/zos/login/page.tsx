import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { ZosLoginClient } from '@/components/control-room/ZosLoginClient';

export const dynamic = 'force-dynamic';

export default async function ZosLoginPage() {
  const h = await headers();
  const session = await getControlRoomSession(h);
  if (session) redirect('/zos/dashboard');
  return <ZosLoginClient />;
}
