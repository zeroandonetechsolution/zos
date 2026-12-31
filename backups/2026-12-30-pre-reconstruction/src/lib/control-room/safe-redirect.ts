export function getSafeControlRoomRedirect(next: string | null | undefined): string {
  if (!next) return '/zos/dashboard';
  if (next.startsWith('/control-room/')) next = next.replace('/control-room', '/zos');
  if (next === '/control-room') next = '/zos/dashboard';
  if (!next.startsWith('/zos')) return '/zos/dashboard';
  if (next.startsWith('//')) return '/zos/dashboard';
  if (next.includes('://')) return '/zos/dashboard';
  return next;
}
