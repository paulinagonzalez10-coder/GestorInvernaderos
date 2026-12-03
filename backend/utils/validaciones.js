const mongoose = require('mongoose');
const ErrorApi = require('./ErrorApi');

//Devuelve un objeto SOLO con los campos permitidos que vienen en "datos".
//Así nadie puede enviar campos que no deben cambiar (como usuarioId o rol).
function elegirCampos(datos, permitidos) {
  const resultado = {};
  for (const campo of permitidos) {
    if (datos[campo] !== undefined) {
      resultado[campo] = datos[campo];
    }
  }
  return resultado;
}

//Revisa que el id tenga el formato de un ObjectId de MongoDB antes de buscarlo.
//como tiene esa estructura... ObjectId('')
function validarId(id, entidad) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ErrorApi(400, `Id de ${entidad} inválido`);
  }
}

//El esquema revisa el formato AAAA-MM-DD, pero no si la fecha existe (2026-02-30 pasaría).
//Si viene una fecha, se comprueba que sea real. Si no viene, el esquema avisa que es obligatoria.
//como el frontend tiene el calendario puesto y permite seleccionar fechas, supongo que no es necesario
//si a pesar de eso, igual puedo escribir que es 30 de febrero, entonces lo agrego a la función
//quizás hacer una función específica para eso y que se use en esta, para que quede más ordenado.
//Problema para la yo del futuro.
function validarFecha(fecha) {
  if (fecha === undefined) {
    return;
  }
  const dia = String(fecha).slice(0, 10);
  const convertida = new Date(`${dia}T00:00:00Z`);
  if (isNaN(convertida) || convertida.toISOString().slice(0, 10) !== dia) {
    throw new ErrorApi(400, 'La fecha no es válida');
  }
}

module.exports = { elegirCampos, validarId, validarFecha };
