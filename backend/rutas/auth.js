//ruta para autenticación
const express = require('express');
const router = express.Router();
const authControlador = require('../controladores/authControlador');

router.post('/login', authControlador.login);
router.post('/refresh', authControlador.refrescar);
router.post('/logout', authControlador.logout);

module.exports = router;
