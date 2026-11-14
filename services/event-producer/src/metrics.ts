import { Registry, Counter, Histogram, collectDefaultMetrics } from 'prom-client';

export const metricsRegistry = new Registry();
collectDefaultMetrics({ register: metricsRegistry });

export const eventsPublishedTotal = new Counter({
  name: 'ep_events_published_total',
  help: 'Total Kafka events published',
  labelNames: ['event_type', 'status'],
  registers: [metricsRegistry],
});

export const publishDurationMs = new Histogram({
  name: 'ep_publish_duration_ms',
  help: 'Kafka publish latency in ms',
  buckets: [5, 10, 25, 50, 100, 250, 500, 1000],
  registers: [metricsRegistry],
});
