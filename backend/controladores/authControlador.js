const authServicio = require('../servicios/authServicio');

const NOMBRE_COOKIE = 'refreshToken';

// Opciones de la cookie del refresh token:
// 1. httpOnly: JavaScript del navegador no puede leerla
// 2. sameSite 'strict': el navegador no la envía desde otros sitios
// 3. secure: solo viaja por HTTPS. En el servidor se activa con COOKIE_SECURE=true en el .env (actualizar .env en servidor);
//en local (http://localhost) queda desactivada para poder probar.
function opcionesCookie(expira) {
  return {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    expires: expira
  };
}

function responderSesion(res, sesion) {
  res.cookie(NOMBRE_COOKIE, sesion.refreshToken, opcionesCookie(sesion.refreshExpira));
  // El refresh token NO va en el cuerpo, solo en la cookie.
  res.json({ accessToken: sesion.accessToken, usuario: sesion.usuario });
}

// POST /auth/login   cuerpo: { "correo": "...", "clave": "..." }
async function login(req, res) {
  const { correo, clave } = req.body;
  const sesion = await authServicio.login(correo, clave);
  responderSesion(res, sesion);
}

// POST /auth/refresh   (sin cuerpo ya que el refresh token viene en la cookie)
async function refrescar(req, res) {
  const sesion = await authServicio.refrescar(req.cookies[NOMBRE_COOKIE]);
  responderSesion(res, sesion);
}

// POST /auth/logout
async function logout(req, res) {
  await authServicio.logout(req.cookies[NOMBRE_COOKIE]);
  res.clearCookie(NOMBRE_COOKIE, { ...opcionesCookie(), expires: undefined });
  res.json({ message: 'Sesión cerrada' });
}

module.exports = { login, refrescar, logout };
