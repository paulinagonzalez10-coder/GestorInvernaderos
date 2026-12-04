//Repositorio de lecturas: única capa que habla con MongoDB (a través del modelo de Mongoose).
const Lectura = require('../modelos/Lectura');

//Las N lecturas más recientes de un sensor (ordenadas de la más nueva a la más antigua).
//-1 en un sort significa en orden descendiente y en fechas, la más nueva siempre es la mayor.
const ultimasDeSensor = (sensorId, cantidad) => Lectura.find({ sensorId }).sort({ fecha: -1 }).limit(cantidad);
const eliminarPorSensor = (sensorId) => Lectura.deleteMany({ sensorId });
// Cambia el nombre del sensor guardado en todas sus lecturas ($set = asignar ese valor al campo)
const renombrarSensor = (sensorId, nombre) => Lectura.updateMany({ sensorId }, { $set: { sensor: nombre } });
//$in: lecturas cuyo sensorId esté en la lista (para eliminar las de varios sensores a la vez)
//No es conveniente guardar TODOS los registros de lectura de por vida. Es mucho espacio.
//Además, sirve para borrar registros en cascada cuando se borra un usuario.
const eliminarPorSensores = (sensorIds) => Lectura.deleteMany({ sensorId: { $in: sensorIds } });
const contar = (filtro) => Lectura.countDocuments(filtro);

module.exports = { ultimasDeSensor, eliminarPorSensor, renombrarSensor, eliminarPorSensores, contar };