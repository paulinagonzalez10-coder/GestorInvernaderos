const express = require('express');
const router = express.Router();
const Cultivo = require('../modelos/Cultivo');

router.get('/', async (req, res) => {
  try {
    const cultivos = await Cultivo.find();
    res.json(cultivos);
    } catch (err) {
    res.status(500).json({ message: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const cultivo = await Cultivo.findById(req.params.id);
        if (!cultivo) {
            return res.status(404).json({ message: 'Cultivo no encontrado' });
        }
    res.json(cultivo); 
} catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const nuevoCultivo = new Cultivo(req.body);
        await nuevoCultivo.save();
        res.status(201).json(nuevoCultivo);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const cultivoEliminado = await Cultivo.findByIdAndDelete(req.params.id);
        if (!cultivoEliminado) {
            return res.status(404).json({ message: 'Cultivo no encontrado' });
        }
        res.json({ message: 'Cultivo eliminado' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        // runValidators: sin esto, Mongoose NO revisa el esquema al actualizar
        const cultivoActualizado = await Cultivo.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!cultivoActualizado) {
            return res.status(404).json({ message: 'Cultivo no encontrado' });
        }
        res.json(cultivoActualizado);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;