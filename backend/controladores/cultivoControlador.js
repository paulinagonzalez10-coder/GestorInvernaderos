//Controlador para los cultivos
//Conecta HTTP con el servicio, o sea, lee solicitudes, 
//llama al servicio y responde con los códigos HTTP que correspondan
//Creo que podría agregar al README algo al respecto más tarde.

const cultivoServicio = require('../servicios/cultivoServicio');
const usuarioActual = require('../utils/usuarioActual');

async function listar(req, res) {
  const { tipo, orden } = req.query;
  const cultivos = await cultivoServicio.listar({ usuarioId: usuarioActual(req), tipo, orden });
  res.json(cultivos);
}
//ej de query: GET /cultivos?tipo=Flor&orden=fecha-desc
//Viendo esto, uno se da cuenta que en realidad los url de las páginas web son bastante legibles
//si se conoce la sintáxis.

async function obtener(req, res) {
  const cultivo = await cultivoServicio.obtener(req.params.id, usuarioActual(req));
  res.json(cultivo);
}

async function crear(req, res) {
  const cultivo = await cultivoServicio.crear(req.body, usuarioActual(req));
  res.status(201).json(cultivo); // 201 = creado
}

async function actualizar(req, res) {
  const cultivo = await cultivoServicio.actualizar(req.params.id, req.body, usuarioActual(req));
  res.json(cultivo);
}

async function eliminar(req, res) {
  await cultivoServicio.eliminar(req.params.id, usuarioActual(req));
  res.json({ message: 'Cultivo eliminado' });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };

//Me pregunto si uno podría recrear la estructura del árbol de archivos de una página
//En base a los url de esta. Claro que uno tendría que leerlos uno por uno
//Y tratar de ver cómo se relacionan, pero me pregunto si se puede aunque sea parcialmente.
//Quizás no, ya que son queries y estas pueden ocupar muchas estructuras de una misma base de datos.
//Pero da para pensar.