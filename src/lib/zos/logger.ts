type LogLevel = 'info' | 'warn' | 'error';

function base(level: LogLevel, event: string, meta?: Record<string, unknown>) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...(meta ?? {}),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const zosLog = {
  info: (event: string, meta?: Record<string, unknown>) => base('info', event, meta),
  warn: (event: string, meta?: Record<string, unknown>) => base('warn', event, meta),
  error: (event: string, meta?: Record<string, unknown>) => base('error', event, meta),
};
