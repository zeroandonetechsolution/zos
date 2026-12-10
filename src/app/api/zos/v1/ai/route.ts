import { NextRequest } from 'next/server';
import { jsonError, jsonOk, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import {
  executeAiTask,
  approveAiAction,
  rejectAiAction,
  listAiActions,
  getAiProviders,
  getDefaultProvider,
  setKillSwitch,
  getKillSwitchStatus,
  DEFAULT_AI_AUTONOMY_LEVEL,
} from '@/lib/zos/ai-orchestration';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

function sessionFromHeaders(h: Headers) {
  return getControlRoomSession(h);
}

export async function GET(req: NextRequest) {
  const h = await headers();
  const session = await sessionFromHeaders(h);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!session.permissions.includes('automation.read') && !session.permissions.includes('security.manage')) {
    return jsonError('FORBIDDEN', 'Permission denied.', 403);
  }

  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  if (action === 'providers') {
    return jsonOk({ providers: getAiProviders(), default: getDefaultProvider().key });
  }

  if (action === 'killswitch') {
    return jsonOk(await getKillSwitchStatus());
  }

  if (action === 'history') {
    const limit = Math.min(200, Math.max(1, Number(searchParams.get('limit') ?? '50')));
    const history = await listAiActions(limit);
    return jsonOk({ history });
  }

  return jsonError('INVALID_ACTION', 'Unknown action.', 400);
}

export async function POST(req: NextRequest) {
  const h = await headers();
  const session = await sessionFromHeaders(h);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!session.permissions.includes('security.manage')) return jsonError('FORBIDDEN', 'Permission denied.', 403);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);

  const task = String(body.task ?? '').trim();
  if (!task) return jsonError('VALIDATION_ERROR', 'Task is required.', 400);
  if (task.length > 2000) return jsonError('VALIDATION_ERROR', 'Task is too long.', 400);

  const context = (body.context && typeof body.context === 'object') ? body.context as Record<string, unknown> : {};
  const requestedLevel = (body.requestedLevel ?? DEFAULT_AI_AUTONOMY_LEVEL) as import('@/lib/zos/ai-governance').AiAutonomyLevel;
  const toolCalls = Array.isArray(body.toolCalls) ? body.toolCalls.filter((t): t is string => typeof t === 'string') : undefined;
  const structuredOutput = Boolean(body.structuredOutput);

  const result = await executeAiTask(
    { task, context, requestedLevel, toolCalls, structuredOutput },
    { id: Number(session.user.id), email: session.user.email, role: session.role },
    h,
  );

  return jsonOk(result, result.success ? 200 : 202);
}

export async function PATCH(req: NextRequest) {
  const h = await headers();
  const session = await sessionFromHeaders(h);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!session.permissions.includes('security.manage')) return jsonError('FORBIDDEN', 'Permission denied.', 403);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);

  const action = String(body.action ?? '');
  const id = Number(body.id);

  if (action === 'approve') {
    if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid approval id is required.', 400);
    const result = await approveAiAction(id, { id: Number(session.user.id), email: session.user.email, role: session.role }, h);
    if (!result.ok) return jsonError('APPROVAL_FAILED', result.error ?? 'Approval failed.', 400);
    return jsonOk({ approved: true, id });
  }

  if (action === 'reject') {
    if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid approval id is required.', 400);
    const reason = String(body.reason ?? 'Rejected by administrator.').slice(0, 500);
    await rejectAiAction(id, { id: Number(session.user.id), email: session.user.email, role: session.role }, reason, h);
    return jsonOk({ rejected: true, id });
  }

  if (action === 'killswitch') {
    if (typeof body.enabled !== 'boolean') return jsonError('VALIDATION_ERROR', 'enabled must be a boolean.', 400);
    await setKillSwitch(body.enabled);
    await zosAudit({
      actor: { id: Number(session.user.id), email: session.user.email, role: session.role },
      action: 'ai.killswitch',
      resourceType: 'ai.governance',
      summary: `AI kill switch ${body.enabled ? 'enabled' : 'disabled'}`,
      ip: getClientIp(h),
    });
    return jsonOk({ killswitch: await getKillSwitchStatus() });
  }

  return jsonError('INVALID_ACTION', 'Unknown action.', 400);
}
