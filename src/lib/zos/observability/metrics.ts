import { Counter, Registry, collectDefaultMetrics } from 'prom-client';

const globalForMetrics = globalThis as unknown as {
  __zeroOneRegistry?: Registry;
  __zeroOneHttpCounter?: Counter<string>;
  __zeroOneAuthCounter?: Counter<string>;
};

function initMetrics() {
  if (!globalForMetrics.__zeroOneRegistry) {
    const registry = new Registry();
    registry.setDefaultLabels({ service: 'zero-and-one-platform' });
    collectDefaultMetrics({ register: registry });

    const httpCounter = new Counter({
      name: 'zeroone_api_requests_total',
      help: 'Total API requests processed by the ZERO & ONE platform',
      labelNames: ['route', 'method', 'status'],
      registers: [registry],
    });

    const authCounter = new Counter({
      name: 'zeroone_auth_events_total',
      help: 'Total authentication and security events',
      labelNames: ['event', 'outcome'],
      registers: [registry],
    });

    globalForMetrics.__zeroOneRegistry = registry;
    globalForMetrics.__zeroOneHttpCounter = httpCounter;
    globalForMetrics.__zeroOneAuthCounter = authCounter;
  }

  return {
    registry: globalForMetrics.__zeroOneRegistry,
    httpCounter: globalForMetrics.__zeroOneHttpCounter!,
    authCounter: globalForMetrics.__zeroOneAuthCounter!,
  };
}

export const metrics = initMetrics();
