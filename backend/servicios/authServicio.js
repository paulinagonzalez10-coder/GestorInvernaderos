// Inicio de sesión con JWT y refresh tokens:
// 1. Access token: JWT de 15 minutos, firmado con HS256.
//El frontend lo envía en cada solicitud con el encabezado Authorization: Bearer <token>.
// 2. Refresh token: texto aleatorio que dura 7 días,
//viaja en una cookie httpOnly y sirve para pedir un access token nuevo sin volver a escribir la contraseña.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const usuarioRepositorio = require('../../../GestorInvernaderos/backend/repositorios/usuarioRepositorio');
const refreshTokenRepositorio = require('../../../GestorInvernaderos/backend/repositorios/refreshTokenRepositorio');
const ErrorApi = require('../../../GestorInvernaderos/backend/utils/ErrorApi');
const { verificarClave } = require('../../../GestorInvernaderos/backend/utils/claves');

const DURACION_ACCESS = '15m';
const DIAS_REFRESH = 7;

//En la base de datos se guarda el hash del refresh token (SHA-256), no el token.
const hashear = (token) => crypto.createHash('sha256').update(token).digest('hex');

//Datos del usuario que se envían al frontend (nunca la clave).
const datosPublicos = (usuario) => ({
  id: String(usuario._id),
  nombre: usuario.nombre,
  correo: usuario.correo,
  rol: usuario.rol
});

function crearAccessToken(usuario) {
  // sub (subject) = a quién pertenece el token. El rol va dentro para revisar permisos sin consultar la base de datos en cada solicitud.
  return jwt.sign(
    { sub: String(usuario._id), rol: usuario.rol, nombre: usuario.nombre },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: DURACION_ACCESS }
  );
}

async function crearRefreshToken(usuarioId) {
  const token = crypto.randomBytes(32).toString('hex'); // 64 caracteres aleatorios
  const expira = new Date(Date.now() + DIAS_REFRESH * 24 * 60 * 60 * 1000);
  await refreshTokenRepositorio.crear({ usuarioId, tokenHash: hashear(token), expira });
  return { token, expira };
}

async function emitirSesion(usuario) {
  const accessToken = crearAccessToken(usuario);
  const refresh = await crearRefreshToken(usuario._id);
  return { accessToken, refreshToken: refresh.token, refreshExpira: refresh.expira, usuario: datosPublicos(usuario) };
}

async function login(correo, clave) {
  if (typeof correo !== 'string' || typeof clave !== 'string' || !correo.trim() || !clave) {
    throw new ErrorApi(400, 'Ingresa tu correo y contraseña');
  }
  const usuario = await usuarioRepositorio.buscarPorCorreoConClave(correo.trim().toLowerCase());
  //El mismo mensaje si el correo no existe o si la contraseña está mal,
  //así no se revela qué correos están registrados.
  if (!usuario || !(await verificarClave(clave, usuario.clave))) {
    throw new ErrorApi(401, 'Correo o contraseña incorrectos');
  }
  return emitirSesion(usuario);
}

//Recibe el refresh token de la cookie y entrega una sesión nueva (rotación).
async function refrescar(token) {
  if (!token) {
    throw new ErrorApi(401, 'No hay sesión iniciada');
  }
  const guardado = await refreshTokenRepositorio.buscarPorHash(hashear(token));
  if (!guardado || guardado.expira < new Date()) {
    throw new ErrorApi(401, 'La sesión expiró, inicia sesión de nuevo');
  }
  if (guardado.usado) {
    //Reutilización: este token ya se había cambiado por otro. Alguien lo copió, así que se cierran todas las sesiones de ese usuario.
    await refreshTokenRepositorio.eliminarPorUsuario(guardado.usuarioId);
    throw new ErrorApi(401, 'Sesión inválida, inicia sesión de nuevo');
  }
  const usuario = await usuarioRepositorio.buscarPorId(guardado.usuarioId);
  if (!usuario) {
    throw new ErrorApi(401, 'La cuenta ya no existe');
  }
  await refreshTokenRepositorio.marcarUsado(guardado._id);
  return emitirSesion(usuario);
}

async function logout(token) {
  if (token) {
    await refreshTokenRepositorio.eliminarPorHash(hashear(token));
  }
}

module.exports = { login, refrescar, logout };

//Me duelen los hombros de tanto escribir.
//Estoy cansada, necesito dormir por 3 días seguidos mínimo.
//Podría usar esto como plantilla para después si tengo que hacer otra página web.
