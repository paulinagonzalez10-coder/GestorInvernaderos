const mongoose = require('mongoose');

const cultivoSchema = new mongoose.Schema({
    nombre: {type: String, required: true, trim: true},
    tipo: {type: String, enum: ['Flor', 'Arbol', 'Comestible'], required: true},
    estacion: {type: Boolean, required: true, default: false},
    fechaPlantacion: {type: Date, default: Date.now},
},
{timestamps: true});

module.exports = mongoose.model('Cultivo', cultivoSchema);