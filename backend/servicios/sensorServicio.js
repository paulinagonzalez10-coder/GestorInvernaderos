//Servicio: Corresponde a las reglas de negocio de los sensores.
//Recibe datos simples y usa el repositorio para leer y guardar.
const sensorRepositorio = require('../repositorios/sensorRepositorio');
const lecturaRepositorio = require('../repositorios/lecturaRepositorio');
const ErrorApi = require('../utils/ErrorApi');
const { elegirCampos, validarId } = require('../utils/validaciones');

const CAMPOS_CREAR = ['nombre', 'tipo', 'descripcion', 'unidad', 'estado'];
//El nombre no se puede editar: las lecturas guardan el nombre del sensor (lo pide el enunciado),
//así que cambiarlo dejaría lecturas con un nombre que ya no existe.
//A menos que lo haya entendido mal.
const CAMPOS_EDITAR = ['tipo', 'descripcion', 'unidad', 'estado'];

async function listar({ usuarioId }) {
  const filtro = {};
  if (usuarioId) {
    filtro.usuarioId = usuarioId;
  }
  return sensorRepositorio.buscar(filtro);
}

async function obtener(id, usuarioId) {
  validarId(id, 'sensor');
  const sensor = await sensorRepositorio.buscarPorId(id);
  if (!sensor || (usuarioId && String(sensor.usuarioId) !== String(usuarioId))) {
    throw new ErrorApi(404, 'Sensor no encontrado');
  }
  return sensor;
}

async function crear(datos, usuarioId) {
  const sensor = elegirCampos(datos, CAMPOS_CREAR);
  //El índice único { usuarioId, nombre } también lo impide, pero así el mensaje es claro.
  //Si permitiera que se cambien los nombres, tendría que cambiar todos los registros en cascada.
  //Veré eso después.
  if (typeof sensor.nombre === 'string' && usuarioId) {
    const repetido = await sensorRepositorio.existe({ usuarioId, nombre: sensor.nombre.trim() });
    if (repetido) {
      throw new ErrorApi(409, 'Ya tienes un sensor con ese nombre');
    }
  }
  return sensorRepositorio.crear({ ...sensor, usuarioId });
}

async function actualizar(id, datos, usuarioId) {
  await obtener(id, usuarioId);
  const cambios = elegirCampos(datos, CAMPOS_EDITAR);
  return sensorRepositorio.actualizar(id, cambios);
}

//Eliminar un sensor elimina también sus lecturas (no tienen sentido sin el sensor).
async function eliminar(id, usuarioId) {
  await obtener(id, usuarioId);
  await lecturaRepositorio.eliminarPorSensor(id);
  await sensorRepositorio.eliminar(id);
}

//Lecturas de un sensor para el gráfico, las últimas "limite", en orden cronológico.
async function listarLecturas(id, usuarioId, limite) {
  await obtener(id, usuarioId);
  let cantidad = parseInt(limite, 10);
  if (isNaN(cantidad) || cantidad < 1) {
    cantidad = 100;
  }
  cantidad = Math.min(cantidad, 500); //tope para no enviar miles de lecturas de una vez
  const lecturas = await lecturaRepositorio.ultimasDeSensor(id, cantidad);
  return lecturas.reverse(); //de la más antigua a la más nueva, como se dibuja el gráfico
}

module.exports = { listar, obtener, crear, actualizar, eliminar, listarLecturas };
