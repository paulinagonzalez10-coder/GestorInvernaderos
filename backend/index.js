require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const conectarDB = require('./config/db');
const manejarErrores = require('./middlewares/manejarErrores');
const { requiereSesion, requiereRol } = require('./middlewares/autenticacion');

//const origenesPermitidos = (process.env.CORS_ORIGIN || 'http://localhost:5500,http://127.0.0.1:5500').split(',');
//app.use(cors({ origin: origenesPermitidos, credentials: true }));
//app.use(express.json());
//app.use(cookieParser()); // deja las cookies de la solicitud en req.cookies

const app = express();
const PORT = process.env.PORT || 3000;

//Si falta JWT_SECRET no se pueden firmar tokens: mejor detenerse al iniciar que fallar en cada login.
if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el archivo .env');
  process.exit(1);
}

//CORS solo hace falta en desarrollo, cuando el frontend corre en otra dirección (por ejemplo,Live Server en el puerto 5500). 
//credentials: true permite que viaje la cookie del refresh token.
//En el servidor, Apache entrega la página y la API desde la misma dirección y CORS no interviene.
const origenesPermitidos = (process.env.CORS_ORIGIN || 'http://localhost:5500,http://127.0.0.1:5500').split(',');
app.use(cors({ origin: origenesPermitidos, credentials: true }));
app.use(express.json());
app.use(cookieParser()); // deja las cookies de la solicitud en req.cookies

//En el servidor, Apache recibe /api/... y lo reenvía a Express SIN el prefijo
//(ProxyPass /api/ http://127.0.0.1:3000/). Por eso las rutas se definen sin /api:
//el frontend llama a /api/health y Express recibe /health.
app.get('/health', (req, res) => {
  // readyState 1 = conectado a MongoDB
  const conectada = mongoose.connection.readyState === 1;
  res.status(conectada ? 200 : 503).json({
    ok: conectada,
    mensaje: conectada ? 'API de GestorInvernaderos funcionando' : 'Sin conexión a la base de datos'
  });
});

//Montar los routers: cada uno responde bajo su prefijo.
//Ej.: router.get('/') de rutas/cultivos.js responde en GET /cultivos
//Inicio y cierre de sesión no requieren estar autenticado.
app.use('/auth', require('./rutas/auth'));
//Invernadero: solo usuarios con sesión y rol "usuario" (cada uno ve solo lo suyo).
app.use('/cultivos', requiereSesion, requiereRol('usuario'), require('./rutas/cultivos'));
app.use('/sensores', requiereSesion, requiereRol('usuario'), require('./rutas/sensores'));
//Gestión de usuarios: solo el administrador.
app.use('/usuarios', requiereSesion, requiereRol('admin'), require('./rutas/usuarios'));

//Cualquier ruta que no exista llega aquí.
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