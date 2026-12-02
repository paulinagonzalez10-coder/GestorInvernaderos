const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },

  // agregué lowercase: true para que así "Juan@..." y "juan@..." sean el mismo usuario
  correo: { type: String, required: true, unique: true, trim: true, lowercase: true },

  // Contraseña hasheada
  // select: false -> no se incluye en las consultas, salvo que se pida con .select('+clave').
  clave: { type: String, required: true, select: false },
  rol: { type: String, required: true, enum: ['admin', 'usuario'], default: 'usuario' }
},
{ timestamps: true });

// El tercer parámetro es el nombre de la colección en MongoDB.
module.exports = mongoose.model('Usuario', usuarioSchema, 'usuarios');