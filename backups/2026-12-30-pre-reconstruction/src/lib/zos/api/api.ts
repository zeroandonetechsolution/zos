import { NextResponse } from 'next/server';

export type ApiErrorBody = { data: null; error: { code: string; message: string; details?: unknown } };
export type ApiOkBody<T> = { data: T; error: null };

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiOkBody<T>>({ data, error: null }, { status });
}

export function err(code: string, message: string, status: number, details?: unknown) {
  const body: ApiErrorBody = { data: null, error: { code, message, ...(details === undefined ? {} : { details }) } };
  return NextResponse.json(body, { status });
}

export function notFound(message = 'Not found.') { return err('NOT_FOUND', message, 404); }
export function badRequest(message: string, details?: unknown) { return err('VALIDATION_ERROR', message, 400, details); }
export function unauthorized(message = 'Authentication required.') { return err('UNAUTHORIZED', message, 401); }
export function forbidden(message = 'Permission denied.', code = 'FORBIDDEN') { return err(code, message, 403); }
export function conflict(message: string, code = 'CONFLICT') { return err(code, message, 409); }
export function tooMany(message = 'Rate limit exceeded.') { return err('RATE_LIMITED', message, 429); }
export function serverError(message = 'Internal server error.') { return err('INTERNAL_ERROR', message, 500); }
