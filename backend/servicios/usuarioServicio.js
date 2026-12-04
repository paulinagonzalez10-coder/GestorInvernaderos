//Servicio: Corresponde a las reglas de negocio de los usuarios.
//Recibe datos simples y usa el repositorio para leer y guardar.
const usuarioRepositorio = require('../repositorios/usuarioRepositorio');
const cultivoRepositorio = require('../repositorios/cultivoRepositorio');
const sensorRepositorio = require('../repositorios/sensorRepositorio');
const lecturaRepositorio = require('../repositorios/lecturaRepositorio');
const ErrorApi = require('../utils/ErrorApi');
const { elegirCampos, validarId } = require('../utils/validaciones');
const { hashearClave } = require('../utils/claves');

async function listar() {
  return usuarioRepositorio.buscar({});
}

//El administrador crea usuarios normales, con su invernadero vacío (sin cultivos ni sensores).
async function crear({ nombre, correo, clave }) {
  if (typeof clave !== 'string' || clave.length < 4) {
    throw new ErrorApi(400, 'La contraseña debe tener al menos 4 caracteres');
  }
  if (typeof correo === 'string') {
    const repetido = await usuarioRepositorio.existe({ correo: correo.trim().toLowerCase() });
    if (repetido) {
      throw new ErrorApi(409, 'Ya existe un usuario con ese correo');
    }
  }
  const usuario = await usuarioRepositorio.crear({
    nombre,
    correo,
    clave: await hashearClave(clave),
    rol: 'usuario' //el rol no viene del cuerpo: nadie puede crearse como admin desde la API
  });
  //Al crear, Mongoose devuelve el documento completo (select: false solo aplica a las búsquedas),
  //así que se quita la clave antes de responder.
  const { clave: _hash, ...sinClave } = usuario.toObject();
  return sinClave;
}

//El administrador puede corregir el nombre, el correo o asignar una contraseña nueva.
//El rol no se puede cambiar desde la API.
async function actualizar(id, datos) {
  validarId(id, 'usuario');
  const cambios = elegirCampos(datos, ['nombre', 'correo', 'clave']);

  if (typeof cambios.correo === 'string') {
    // $ne = "distinto de": busca otro usuario (que no sea este) con el mismo correo
    const repetido = await usuarioRepositorio.existe({ correo: cambios.correo.trim().toLowerCase(), _id: { $ne: id } });
    if (repetido) {
      throw new ErrorApi(409, 'Ya existe un usuario con ese correo');
    }
  }

  if (cambios.clave !== undefined) {
    if (typeof cambios.clave !== 'string' || cambios.clave.length < 4) {
      throw new ErrorApi(400, 'La contraseña debe tener al menos 4 caracteres');
    }
    cambios.clave = await hashearClave(cambios.clave);
  }

  const usuario = await usuarioRepositorio.actualizar(id, cambios);
  if (!usuario) {
    throw new ErrorApi(404, 'Usuario no encontrado');
  }
  return usuario; //la clave no viene: findByIdAndUpdate respeta select: false
}

//Elimina la cuenta y todos sus registros: lecturas de sus sensores, sensores y cultivos.
async function eliminar(id) {
  validarId(id, 'usuario');
  const usuario = await usuarioRepositorio.buscarPorId(id);
  if (!usuario) {
    throw new ErrorApi(404, 'Usuario no encontrado');
  }
  const sensores = await sensorRepositorio.buscar({ usuarioId: id });
  await lecturaRepositorio.eliminarPorSensores(sensores.map((s) => s._id));
  await sensorRepositorio.eliminarPorUsuario(id);
  await cultivoRepositorio.eliminarPorUsuario(id);
  await usuarioRepositorio.eliminar(id);
}

//Datos de todos los invernaderos, para el panel del administrador
//(resumen global e invernaderos globales con filtro por usuario).
async function datosGlobales() {
  const [usuarios, cultivos, sensores, totalLecturas] = await Promise.all([
    usuarioRepositorio.buscar({}),
    cultivoRepositorio.buscar({}, { fecha: 1 }),
    sensorRepositorio.buscar({}),
    lecturaRepositorio.contar({})
  ]);
  return { usuarios, cultivos, sensores, totalLecturas };
}

module.exports = { listar, crear, actualizar, eliminar, datosGlobales };
