import { Registry, Counter, Gauge, collectDefaultMetrics } from 'prom-client';

export const metricsRegistry = new Registry();
collectDefaultMetrics({ register: metricsRegistry });

export const wsConnectionsActive = new Gauge({
  name: 'ws_active_connections_total',
  help: 'Current number of active WebSocket connections',
  registers: [metricsRegistry],
});

export const wsConnectionsRejectedTotal = new Counter({
  name: 'ws_connections_rejected_total',
  help: 'WebSocket connections rejected (limit or auth failure)',
  labelNames: ['reason'],
  registers: [metricsRegistry],
});

export const notificationsDeliveredTotal = new Counter({
  name: 'ws_notifications_delivered_total',
  help: 'Notifications delivered to WebSocket clients',
  labelNames: ['status'],
  registers: [metricsRegistry],
});

export const redisSubscriptionsActive = new Gauge({
  name: 'ws_redis_subscriptions_active',
  help: 'Active per-user Redis channel subscriptions',
  registers: [metricsRegistry],
});
