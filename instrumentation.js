// instrumentation.js
// Inicialización del SDK de OpenTelemetry con carga temprana (Early Loading).
// Se carga ANTES que la aplicación, con la opción --require de Node:
//   node --require ./instrumentation.js app.js
// Así el SDK parchea Express y el módulo http antes de que se importen.
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { resourceFromAttributes } = require('@opentelemetry/resources');
const { ATTR_SERVICE_NAME } = require('@opentelemetry/semantic-conventions');

// Identidad del servicio con la constante semántica estándar (service.name).
// Sin esto las trazas llegan como "unknown_service".
const resource = resourceFromAttributes({
  [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME || 'backend-express-demo',
});

// El endpoint del Collector viene de una variable de entorno estándar de OTel.
// El valor por defecto es el Collector local (puerto OTLP/HTTP 4318).
const baseEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318';
const traceExporter = new OTLPTraceExporter({ url: `${baseEndpoint}/v1/traces` });

const sdk = new NodeSDK({
  resource,
  traceExporter,
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

// Apagado ordenado: envía las trazas pendientes antes de cerrar el proceso.
process.on('SIGTERM', () => {
  sdk.shutdown().finally(() => process.exit(0));
});
