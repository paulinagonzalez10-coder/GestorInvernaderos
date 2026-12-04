//Rutas ahora solo definen qué método y dirección llama a qué función del controlador.
const express = require('express');
const router = express.Router();
const usuarioControlador = require('../controladores/usuarioControlador');

router.get('/', usuarioControlador.listar);
router.get('/datos-globales', usuarioControlador.datosGlobales);
router.post('/', usuarioControlador.crear);
router.put('/:id', usuarioControlador.actualizar);
router.delete('/:id', usuarioControlador.eliminar);

module.exports = router;