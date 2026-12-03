//Servicio: Corresponde a las reglas de negocio de los sensores.
//Recibe datos simples y usa el repositorio para leer y guardar.
const sensorRepositorio = require('../repositorios/sensorRepositorio');
const lecturaRepositorio = require('../repositorios/lecturaRepositorio');
const ErrorApi = require('../utils/ErrorApi');
const { elegirCampos, validarId } = require('../utils/validaciones');

const CAMPOS_EDITABLES = ['nombre', 'tipo', 'descripcion', 'unidad', 'estado'];
//Ahora todos los campos son editables (la id no cuenta aquí) así que ya no es necesario CAMPOS_CREAR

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
  const sensor = elegirCampos(datos, CAMPOS_EDITABLES);
  // El índice único { usuarioId, nombre } también lo impide, pero así el mensaje es claro.
  if (typeof sensor.nombre === 'string' && usuarioId) {
    const repetido = await sensorRepositorio.existe({ usuarioId, nombre: sensor.nombre.trim() });
    if (repetido) {
      throw new ErrorApi(409, 'Ya tienes un sensor con ese nombre');
    }
  }
  return sensorRepositorio.crear({ ...sensor, usuarioId });
}

async function actualizar(id, datos, usuarioId) {
  const sensorActual = await obtener(id, usuarioId);
  const cambios = elegirCampos(datos, CAMPOS_EDITABLES);

  const nombreNuevo = typeof cambios.nombre === 'string' ? cambios.nombre.trim() : undefined; //se compara sin espacios al inicio ni al final, como lo guarda el esquema
  const cambiaNombre = nombreNuevo !== undefined && nombreNuevo !== sensorActual.nombre;

  if (cambiaNombre && nombreNuevo !== '') {
    //Otro sensor del mismo dueño con ese nombre ($ne = "distinto de": excluye a este sensor)
    const repetido = await sensorRepositorio.existe({
      usuarioId: sensorActual.usuarioId,
      nombre: nombreNuevo,
      _id: { $ne: id }
    });
    if (repetido) {
      throw new ErrorApi(409, 'Ya tienes un sensor con ese nombre');
    }
  }

  const sensor = await sensorRepositorio.actualizar(id, cambios);

  //Las lecturas guardan el nombre del sensor (lo pide el enunciado), así que se
  //actualizan también. Va después de guardar el sensor, es decir si el nombre no era válido, el
  //esquema ya lanzó un error y las lecturas no se tocan. Se cambia el nombre en cascada
  if (cambiaNombre) {
    await lecturaRepositorio.renombrarSensor(id, sensor.nombre);
  }
  return sensor;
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
