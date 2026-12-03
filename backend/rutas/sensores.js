const express = require('express');
const router = express.Router();
const Sensor = require('../modelos/Sensores');

router.get('/', async (req, res) => {
  try {
    const sensores = await Sensor.find();
    res.json(sensores);
    } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
    const sensor = await Sensor.findById(req.params.id);
    if (!sensor) {
        return res.status(404).json({ message: 'Sensor no encontrado' });
    }
    res.json(sensor);
});

router.post('/', async (req, res) => {
    try {
        const nuevoSensor = new Sensor(req.body);
        await nuevoSensor.save();
        res.status(201).json(nuevoSensor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const sensorEliminado = await Sensor.findByIdAndDelete(req.params.id);
        if (!sensorEliminado) {
            return res.status(404).json({ message: 'Sensor no encontrado' });
        }
        res.json({ message: 'Sensor eliminado' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        // runValidators: sin esto, Mongoose NO revisa el esquema al actualizar
        const sensorActualizado = await Sensor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!sensorActualizado) {
            return res.status(404).json({ message: 'Sensor no encontrado' });
        }
        res.json(sensorActualizado);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;