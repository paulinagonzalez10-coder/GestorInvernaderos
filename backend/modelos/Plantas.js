const mongoose = require('mongoose');

const plantaSchema = new mongoose.Schema({
    nombre: {type: String, required: true, trim: true},
    tipo: {type: String, enum: ['Flor', 'Arbol', 'Comestible'], required: true},
    estacion: {type: Boolean, required: true, default: false},
    fechaPlantacion: {type: Date, default: Date.now},
},
{timestamps: true});

module.exports = mongoose.model('Planta', plantaSchema);