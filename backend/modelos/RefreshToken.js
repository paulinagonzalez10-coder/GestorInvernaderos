// modelo de los Refresh tokens
const mongoose = require('mongoose');

//Refresh tokens emitidos. Se guarda el HASH del token, nunca el token.
//Si alguien leyera la base de datos, no podría usarlos para iniciar sesión.
const refreshTokenSchema = new mongoose.Schema({
  usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  tokenHash: { type: String, required: true, unique: true },
  //Rotación: cada refresh token se usa una sola vez.
  //Si llega uno ya usado, alguien lo copió, y se revocan todos los tokens de ese usuario.
  usado: { type: Boolean, default: false },
  expira: { type: Date, required: true }
},
{ timestamps: true });

//Índice TTL: MongoDB borra solo cada documento cuando pasa su fecha de expiración "expira".
refreshTokenSchema.index({ expira: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RefreshToken', refreshTokenSchema, 'refreshTokens');

