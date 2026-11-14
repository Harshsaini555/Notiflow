import { Registry, Counter, collectDefaultMetrics } from 'prom-client';

export const metricsRegistry = new Registry();
collectDefaultMetrics({ register: metricsRegistry });

export const cronJobsExecutedTotal = new Counter({
  name: 'cron_jobs_executed_total',
  help: 'Total cron job executions',
  labelNames: ['job_name', 'status'],
  registers: [metricsRegistry],
});

export const cronLockAcquisitionsTotal = new Counter({
  name: 'cron_lock_acquisitions_total',
  help: 'Total distributed lock acquisition attempts',
  labelNames: ['job_name', 'result'],
  registers: [metricsRegistry],
});
