import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { SimpleSpanProcessor } from '@opentelemetry/sdk-trace-node';

const exporter = new OTLPTraceExporter({
  url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces',
});

export const sdk = new NodeSDK({
  resource: new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: 'notification-processor',
  }),
  spanProcessor: new SimpleSpanProcessor(exporter),
});

export function initTracing(): void {
  try {
    sdk.start();
    console.log('[INFO] OpenTelemetry tracing initialized');
  } catch (err) {
    console.error('[ERROR] Failed to initialize tracing:', err);
  }
}
