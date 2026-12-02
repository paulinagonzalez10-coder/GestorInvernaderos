const express = require('express');
const router = express.Router();
const Usuario = require('../modelos/Usuario');

router.get('/', async (req, res) => {
  try {
    const usuarios = await Usuario.find();
    res.json(usuarios);
    } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
    try {
        const nuevoUsuario = new Usuario(req.body);
        await nuevoUsuario.save();
        res.status(201).json(nuevoUsuario);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
     await Usuario.findByIdAndDelete(req.params.id);
     res.json({ message: 'Usuario eliminado' });
    } catch (err) {
     res.status(500).json({ message: err.message });
    }   
});

module.exports = router;
