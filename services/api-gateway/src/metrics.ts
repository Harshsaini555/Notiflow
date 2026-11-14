import { Registry, Counter, Histogram, collectDefaultMetrics } from 'prom-client';

export const metricsRegistry = new Registry();
collectDefaultMetrics({ register: metricsRegistry });

export const httpRequestsTotal = new Counter({
  name: 'ag_http_requests_total',
  help: 'Total HTTP requests received',
  labelNames: ['method', 'route', 'status'],
  registers: [metricsRegistry],
});

export const cacheHitsTotal = new Counter({
  name: 'ag_cache_hits_total',
  help: 'Total notification cache hits',
  registers: [metricsRegistry],
});

export const cacheMissesTotal = new Counter({
  name: 'ag_cache_misses_total',
  help: 'Total notification cache misses',
  registers: [metricsRegistry],
});

export const dbQueryDurationMs = new Histogram({
  name: 'ag_db_query_duration_ms',
  help: 'MongoDB query latency in ms',
  buckets: [5, 10, 25, 50, 100, 250, 500, 1000],
  registers: [metricsRegistry],
});
