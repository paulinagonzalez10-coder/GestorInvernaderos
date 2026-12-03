require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const conectarDB = require('./config/db');
const manejarErrores = require('./middlewares/manejarErrores');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// En el servidor, Apache recibe /api/... y lo reenvía a Express SIN el prefijo
// (ProxyPass /api/ http://127.0.0.1:3000/). Por eso las rutas se definen sin /api:
// el frontend llama a /api/health y Express recibe /health.
app.get('/health', (req, res) => {   // <- antes '/api/health'
  const conectada = mongoose.connection.readyState === 1;
  res.status(conectada ? 200 : 503).json({
    ok: conectada,
    mensaje: conectada ? 'API de GestorInvernaderos funcionando' : 'Sin conexión a la base de datos'
  });
});

// Montar los routers
app.use('/cultivos', require('./rutas/cultivos'));
app.use('/sensores', require('./rutas/sensores'));
app.use('/usuarios', require('./rutas/usuarios'));

// Cualquier ruta que no exista llega aquí.
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

//Manejo de errores: siempre al final. Convierte los errores en respuestas JSON con su código HTTP.
app.use(manejarErrores);

// Primero se conecta a MongoDB y recién después se abre el puerto.
// Si la conexión falla, db.js termina el proceso y el servidor nunca queda escuchando.
//Es lo que explicó el profe de las promesas en el código
//conectarDB() es la promesa y .then() se encarga de ver que se cumpla.
conectarDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
});