import { Registry, Counter, Histogram, Gauge, collectDefaultMetrics } from 'prom-client';

export const metricsRegistry = new Registry();
collectDefaultMetrics({ register: metricsRegistry });

export const eventsProcessedTotal = new Counter({
  name: 'np_events_processed_total',
  help: 'Total number of Kafka events processed',
  labelNames: ['status', 'event_type'],
  registers: [metricsRegistry],
});

export const dlqMessagesTotal = new Counter({
  name: 'np_dlq_messages_total',
  help: 'Total messages sent to DLQ',
  registers: [metricsRegistry],
});

export const fanOutDurationMs = new Histogram({
  name: 'np_fanout_duration_ms',
  help: 'Time taken for admin fan-out operations in ms',
  buckets: [100, 500, 1000, 5000, 10000, 30000],
  registers: [metricsRegistry],
});

export const fanOutUsersGauge = new Gauge({
  name: 'np_fanout_users_last',
  help: 'Number of users in the last fan-out operation',
  registers: [metricsRegistry],
});
