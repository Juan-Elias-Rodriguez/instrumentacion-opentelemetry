# Instrumentación con OpenTelemetry

Pre-entrega 1 del curso *Observabilidad de tu backend con Grafana* (Coderhouse, 2026): un backend Express que emite trazas automáticas hacia un OpenTelemetry Collector local, donde el exporter `debug` permite validar el flujo.

## Contenido

| Archivo | Para qué sirve |
|---|---|
| `otel-collector-config.yaml` | Collector: receiver OTLP (gRPC 4317 y HTTP 4318), processor `batch`, exporter `debug` y pipelines de trazas, métricas y logs |
| `instrumentation.js` | SDK de OpenTelemetry con carga temprana. Define `service.name` con la constante semántica `ATTR_SERVICE_NAME` |
| `app.js` | Backend Express de ejemplo (`/` y `/productos`). No importa nada de OpenTelemetry |
| `docker-compose.yaml` y `Dockerfile` | Levantan el Collector y la app con un solo comando |
| `evidencias/` | Captura de la salida del exporter `debug` |

## Cómo arrancarlo

Con Docker (Collector y app juntos):

```bash
docker compose up --build
```

Sin Docker, con el Collector ya corriendo en el puerto 4318:

```bash
npm install
npm start    # node --require ./instrumentation.js app.js
```

Para generar una traza, pedile algo a la app desde otra terminal:

```bash
curl http://localhost:3000/productos
```

Los spans aparecen en la consola del Collector, impresos por el exporter `debug`.

## Evidencia

Salida real del exporter `debug` en la consola del Collector después de pedir `GET /productos`. Se ve el recurso `service.name: backend-express-demo`, el comando de arranque con `--require ./instrumentation.js` y el span `GET /productos` recibido.

![Salida del exporter debug](evidencias/01-salida-exporter-debug.png)

## Cómo funciona

- **Carga temprana:** `instrumentation.js` se carga con `--require`, antes que `app.js`. Así el SDK parchea `http` y Express antes de que se importen y los spans salen solos, sin tocar el código de la app.
- **Identidad del servicio:** el nombre sale de `OTEL_SERVICE_NAME` y se asigna con `ATTR_SERVICE_NAME` de `@opentelemetry/semantic-conventions`. Sin eso las trazas llegarían como `unknown_service`.
- **Variables de entorno:** el endpoint del Collector viene de `OTEL_EXPORTER_OTLP_ENDPOINT` (en Compose apunta a `http://otel-collector:4318`). No hay credenciales en el código.
- **Collector:** recibe por OTLP, agrupa con `batch` y exporta a `debug` en tres pipelines.

## Uso de IA

Este trabajo se hizo con ayuda de Claude (IA), que preparó los archivos del repositorio. Yo levanté el entorno con Docker, generé la traza y tomé la captura de la salida del Collector.
