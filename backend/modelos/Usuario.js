const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
  nombre: {type: String, required: true, trim: true},
  correo: {type: String, required: true, unique: true, trim: true},
  rol: {type: String, required: true, enum: ['admin', 'usuario'], default: 'usuario'},
    
    tieneInvernadero: {type: Boolean, default: function() { return this.rol !== 'admin'; }},

    plantas: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Planta' }],
    sensores: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sensor' }],
},

{timestamps: true});

module.exports = mongoose.model('Usuario', usuarioSchema);