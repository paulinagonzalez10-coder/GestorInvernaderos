const mongoose = require('mongoose');

const TIPOS_CULTIVO = ['Alimentario', 'Flor', 'Árbol', 'Ornamental', 'Otro'];

const cultivoSchema = new mongoose.Schema({
    //Dueño del cultivo: el _id del usuario. Con esto la API filtra los cultivos de cada usuario.
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    nombre: { type: String, required: true, trim: true },
    tipo: { type: String, enum: TIPOS_CULTIVO, required: true },
    estacional: { type: Boolean, required: true, default: false },
    //Fecha de cultivo como texto AAAA-MM-DD (igual que en el frontend): 
    fecha: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }
},
{ timestamps: true });

//Acelera la consulta más común: los cultivos de un usuario, filtrados por tipo.
//Básicamente un query
cultivoSchema.index({ usuarioId: 1, tipo: 1 });

module.exports = mongoose.model('Cultivo', cultivoSchema, 'cultivos');