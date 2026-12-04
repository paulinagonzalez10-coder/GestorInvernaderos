//Repositorio de los refresh tokens
const RefreshToken = require('../modelos/RefreshToken');

const crear = (datos) => RefreshToken.create(datos);
const buscarPorHash = (tokenHash) => RefreshToken.findOne({ tokenHash });
const marcarUsado = (id) => RefreshToken.findByIdAndUpdate(id, { $set: { usado: true } });
const eliminarPorHash = (tokenHash) => RefreshToken.deleteOne({ tokenHash });
const eliminarPorUsuario = (usuarioId) => RefreshToken.deleteMany({ usuarioId });

module.exports = { crear, buscarPorHash, marcarUsado, eliminarPorHash, eliminarPorUsuario };
