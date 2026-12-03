//Rutas ahora solo definen qué método y dirección llama a qué función del controlador.
const express = require('express');
const router = express.Router();
const sensorControlador = require('../controladores/sensorControlador');

router.get('/', sensorControlador.listar);
router.get('/:id', sensorControlador.obtener);
router.get('/:id/lecturas', sensorControlador.listarLecturas);
router.post('/', sensorControlador.crear);
router.put('/:id', sensorControlador.actualizar);
router.delete('/:id', sensorControlador.eliminar);

module.exports = router;