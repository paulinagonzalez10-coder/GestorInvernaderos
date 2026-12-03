//Repositorio de usuarios: única capa que habla con MongoDB (a través del modelo de Mongoose).
const Usuario = require('../modelos/Usuario');

//La clave tiene select: false en el modelo, así que estas consultas nunca la devuelven.
const buscar = (filtro) => Usuario.find(filtro).sort({ nombre: 1 });
const buscarPorId = (id) => Usuario.findById(id);
const existe = (filtro) => Usuario.exists(filtro);
const crear = (datos) => Usuario.create(datos);
//runValidators: revisa el esquema también al actualizar, ya que por defecto Mongoose no lo hace.
const actualizar = (id, cambios) => Usuario.findByIdAndUpdate(id, cambios, { new: true, runValidators: true });
const eliminar = (id) => Usuario.findByIdAndDelete(id);
const contar = (filtro) => Usuario.countDocuments(filtro);

module.exports = { buscar, buscarPorId, existe, crear, actualizar, eliminar, contar };
