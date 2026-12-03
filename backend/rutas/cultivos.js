//Rutas ahora solo definen qué método y dirección llama a qué función del controlador.
const express = require('express');
const router = express.Router();
const cultivoControlador = require('../controladores/cultivoControlador');

router.get('/', cultivoControlador.listar);
router.get('/:id', cultivoControlador.obtener);
router.post('/', cultivoControlador.crear);
router.put('/:id', cultivoControlador.actualizar);
router.delete('/:id', cultivoControlador.eliminar);

module.exports = router;