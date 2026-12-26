// app.js — backend de ejemplo. No importa nada de OpenTelemetry:
// la instrumentación se carga aparte con --require.
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json({ servicio: 'backend-express-demo', estado: 'ok' });
});

app.get('/productos', (req, res) => {
  res.json([{ id: 1, nombre: 'Muzzarella' }, { id: 2, nombre: 'Fugazzeta' }]);
});

const server = app.listen(PORT, () => console.log(`App escuchando en el puerto ${PORT}`));
process.on('SIGTERM', () => server.close());
