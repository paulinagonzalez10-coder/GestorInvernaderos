//Función usuarioActual
//Esta función devuelve el id del usuario qiue está actualmente en la sesión
//Pero necesita el middleware de autenticación para que funcione
//Así que por ahora está indefinido.

function usuarioActual(req) {
  return req.usuario ? req.usuario.id : undefined;
}

module.exports = usuarioActual;