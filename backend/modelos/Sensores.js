const mongoose = require('mongoose');
const sensorSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  tipo: { type: String, enum: ['temperatura', 'humedad', 'acidez_suelo'], required: true },
  descripcion: { type: String, trim: true },
  unidad: { type: String, required: true, trim: true },
  estado: { type: String, enum: ['activo', 'mantenimiento','inactivo'], default: 'activo' },
},
{timestamps: true});
module.exports = mongoose.model('Sensor', sensorSchema);