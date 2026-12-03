//Servicio: Corresponde a las reglas de negocio de los cultivos.
//Recibe datos simples y usa el repositorio para leer y guardar.
const cultivoRepositorio = require('../repositorios/cultivoRepositorio');
const ErrorApi = require('../utils/ErrorApi');
const { elegirCampos, validarId, validarFecha } = require('../utils/validaciones');

//Campos que el usuario puede enviar. usuarioId lo pone el servidor, NUNCA el usuario.
const CAMPOS_EDITABLES = ['nombre', 'tipo', 'estacional', 'fecha'];

//Lista los cultivos. El filtro por tipo y el orden por fecha se hacen en la base de datos.
async function listar({ usuarioId, tipo, orden }) {
  const filtro = {};
  if (usuarioId) {
    filtro.usuarioId = usuarioId;
  }
  if (typeof tipo === 'string' && tipo !== '') {
    filtro.tipo = tipo;
  }
  const sentido = orden === 'fecha-desc' ? -1 : 1; // 1 = más antiguo primero, -1 = más reciente primero.
  return cultivoRepositorio.buscar(filtro, { fecha: sentido });
}

async function obtener(id, usuarioId) {
  validarId(id, 'cultivo');
  const cultivo = await cultivoRepositorio.buscarPorId(id);
  //Si el cultivo es de otro usuario se responde 404, igual que si no existiera,
  //así no se revela que ese id existe y se mantiene la privacidad de cada usuario.
  if (!cultivo || (usuarioId && String(cultivo.usuarioId) !== String(usuarioId))) {
    throw new ErrorApi(404, 'Cultivo no encontrado');
  }
  return cultivo;
}

async function crear(datos, usuarioId) {
  const cultivo = elegirCampos(datos, CAMPOS_EDITABLES);
  validarFecha(cultivo.fecha);
  return cultivoRepositorio.crear({ ...cultivo, usuarioId });
}

async function actualizar(id, datos, usuarioId) {
  await obtener(id, usuarioId); // comprueba que existe y que es del usuario
  const cambios = elegirCampos(datos, CAMPOS_EDITABLES);
  validarFecha(cambios.fecha);
  return cultivoRepositorio.actualizar(id, cambios);
}

async function eliminar(id, usuarioId) {
  await obtener(id, usuarioId);
  await cultivoRepositorio.eliminar(id);
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
