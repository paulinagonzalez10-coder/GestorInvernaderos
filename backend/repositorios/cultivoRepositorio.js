//Repositorio de cultivos: única capa que habla con MongoDB (a través del modelo de Mongoose).
const Cultivo = require('../modelos/Cultivo');

//Creo que no es tan distinto a SQL, lógicamente hablando. Aunque sí es más compacto en escritura...creo
const buscar = (filtro, orden) => Cultivo.find(filtro).sort(orden);
const buscarPorId = (id) => Cultivo.findById(id);
const crear = (datos) => Cultivo.create(datos);
//runValidators: revisa el esquema también al actualizar (por defecto Mongoose no lo hace)
const actualizar = (id, cambios) => Cultivo.findByIdAndUpdate(id, cambios, { new: true, runValidators: true });
const eliminar = (id) => Cultivo.findByIdAndDelete(id);
const eliminarPorUsuario = (usuarioId) => Cultivo.deleteMany({ usuarioId });
const contar = (filtro) => Cultivo.countDocuments(filtro);

module.exports = { buscar, buscarPorId, crear, actualizar, eliminar, eliminarPorUsuario, contar };
