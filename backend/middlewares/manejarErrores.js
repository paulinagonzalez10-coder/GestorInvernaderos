const mongoose = require('mongoose');
const ErrorApi = require('../utils/ErrorApi');

//Middleware de errores: Express lo reconoce porque recibe 4 parámetros (err, req, res, next).
//En Express 5, si una función async de un controlador lanza un error, llega solo aquí,
//así que los controladores no necesitan try/catch.
//Y como estamos usando Express 5.1.0 para arriba, debiera funcionar bien.
function manejarErrores(err, req, res, next) {
  //Errores lanzados a propósito por los servicios (404, 409, etc.)
  if (err instanceof ErrorApi) {
    return res.status(err.status).json({ message: err.message });
  }

  //El esquema de Mongoose rechazó los datos (campo obligatorio, valor fuera del enum, etc.)
  if (err instanceof mongoose.Error.ValidationError) {
    const errores = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Datos inválidos', errores });
  }

  //Un valor no se pudo convertir al tipo del esquema (por ejemplo, texto en un campo numérico como las fechas o las mismas claves)
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Valor inválido para ${err.path}` });
  }

  //Índice único: ya existe un documento con ese valor (correo (entre usuarios) o nombre de sensor repetido (para un mismo usuario) )
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Ya existe un registro con esos datos' });
  }

  //El cuerpo de la solicitud no era un JSON válido (lo detecta express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo de la solicitud no es un JSON válido' });
  }

  //Cualquier otro error: se registra en la consola y se responde sin dar detalles internos porque el usuario no necesita saber que tampoco sabemos cuál es el problema.
  console.error(err);
  res.status(500).json({ message: 'Error interno del servidor' });
}

module.exports = manejarErrores;
