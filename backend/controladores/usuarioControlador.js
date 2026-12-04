//Controlador para Usuarios
//Se encrga de las queries de listar, crear y eliminar usuarios.

const usuarioServicio = require('../servicios/usuarioServicio');


async function listar(req, res) {
  const usuarios = await usuarioServicio.listar();
  res.json(usuarios);
}

async function crear(req, res) {
  const usuario = await usuarioServicio.crear(req.body);
  res.status(201).json(usuario);
}

async function actualizar(req, res) {
  const usuario = await usuarioServicio.actualizar(req.params.id, req.body);
  res.json(usuario);
}

async function eliminar(req, res) {
  await usuarioServicio.eliminar(req.params.id);
  res.json({ message: 'Usuario y sus registros eliminados' });
}

// GET /usuarios/datos-globales
async function datosGlobales(req, res) {
  res.json(await usuarioServicio.datosGlobales());
}

module.exports = { listar, crear, actualizar, eliminar, datosGlobales };