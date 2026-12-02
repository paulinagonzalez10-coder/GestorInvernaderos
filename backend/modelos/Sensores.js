const mongoose = require('mongoose');

const TIPOS_SENSOR = ['Temperatura', 'Humedad ambiente', 'Humedad de suelo', 'pH de suelo', 'Luminosidad', 'CO2', 'Otro'];

const sensorSchema = new mongoose.Schema({
  //Dueño del sensor: el _id del usuario.
  usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  nombre: { type: String, required: true, trim: true },
  tipo: { type: String, enum: TIPOS_SENSOR, default: 'Otro' },
  descripcion: { type: String, required: true, trim: true },
  unidad: { type: String, required: true, trim: true },
  estado: { type: String, enum: ['Activo', 'Mantenimiento', 'Desconectado'], default: 'Activo' }
},
{ timestamps: true });

//El nombre del sensor es único dentro del invernadero de cada usuario:
//un usuario no puede repetir un nombre, pero dos usuarios distintos sí pueden usar el mismo.
//Al menos así lo entendí en el enunciado que mandó el profe
sensorSchema.index({ usuarioId: 1, nombre: 1 }, { unique: true });

// Sin el tercer parámetro, Mongoose llamaría a la colección "sensors" O-o
module.exports = mongoose.model('Sensor', sensorSchema, 'sensores');
