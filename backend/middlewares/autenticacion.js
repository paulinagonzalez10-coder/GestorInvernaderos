//Middleware de autenticaición
const jwt = require('jsonwebtoken');

//Revisa el access token del encabezado "Authorization: Bearer <token>".
//Si es válido, deja los datos del usuario en req.usuario para los controladores.
function requiereSesion(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const [tipo, token] = encabezado.split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Debes iniciar sesión' });
  }
  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.usuario = { id: datos.sub, rol: datos.rol, nombre: datos.nombre };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      //Código propio para que el frontend sepa que debe pedir uno nuevo con /auth/refresh
      return res.status(401).json({ message: 'La sesión expiró', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ message: 'Token inválido' });
  }
}

//Restringe una ruta a un rol. Se usa después de requiereSesion.
//401 = no se sabe quién es; 403 = se sabe quién es, pero no tiene permiso.
function requiereRol(rol) {
  return (req, res, next) => {
    if (!req.usuario || req.usuario.rol !== rol) {
      return res.status(403).json({ message: 'No tienes permiso para esta acción' });
    }
    next();
  };
}

module.exports = { requiereSesion, requiereRol };
