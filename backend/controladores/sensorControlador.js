//Controlador para los sensores

const sensorServicio = require('../servicios/sensorServicio');
const usuarioActual = require('../utils/usuarioActual');


async function listar(req, res) {
  const sensores = await sensorServicio.listar({ usuarioId: usuarioActual(req) });
  res.json(sensores);
}

async function obtener(req, res) {
  const sensor = await sensorServicio.obtener(req.params.id, usuarioActual(req));
  res.json(sensor);
}

async function crear(req, res) {
  const sensor = await sensorServicio.crear(req.body, usuarioActual(req));
  res.status(201).json(sensor);
}

async function actualizar(req, res) {
  const sensor = await sensorServicio.actualizar(req.params.id, req.body, usuarioActual(req));
  res.json(sensor);
}

async function eliminar(req, res) {
  await sensorServicio.eliminar(req.params.id, usuarioActual(req));
  res.json({ message: 'Sensor eliminado' });
}

//ej de query: GET /sensores/:id/lecturas?limite=50
//esta es para obtener las lecturas por sensor y usuario. Máximo 50
async function listarLecturas(req, res) {
  const lecturas = await sensorServicio.listarLecturas(req.params.id, usuarioActual(req), req.query.limite);
  res.json(lecturas);
}

module.exports = { listar, obtener, crear, actualizar, eliminar, listarLecturas };
