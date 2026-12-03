//Repositorio de sensores: única capa que habla con MongoDB (a través del modelo de Mongoose).
const Sensor = require('../modelos/Sensores');

//Sensores ordenados por id de manera ascendente.
const buscar = (filtro) => Sensor.find(filtro).sort({ nombre: 1 });
const buscarPorId = (id) => Sensor.findById(id);
const existe = (filtro) => Sensor.exists(filtro);
const crear = (datos) => Sensor.create(datos);
const actualizar = (id, cambios) => Sensor.findByIdAndUpdate(id, cambios, { new: true, runValidators: true });
const eliminar = (id) => Sensor.findByIdAndDelete(id);
const eliminarPorUsuario = (usuarioId) => Sensor.deleteMany({ usuarioId });
const contar = (filtro) => Sensor.countDocuments(filtro);

module.exports = { buscar, buscarPorId, existe, crear, actualizar, eliminar, eliminarPorUsuario, contar };
