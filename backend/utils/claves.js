//Hasheo de contraseñas con scrypt (módulo crypto de Node, bendito seas), como en la ayudantía de JWT c:.
//En la base de datos se guarda "sal:hash" (en hexadecimal), nunca la contraseña.
const { scrypt, randomBytes, timingSafeEqual } = require('crypto');
const { promisify } = require('util');

//promisify convierte scrypt (que usa callback) en una función que se puede usar con await.
//Se usa la versión asíncrona en vez de scryptSync para no bloquear el servidor mientras calcula.
//Sería algo lento si no.
const scryptAsync = promisify(scrypt);
const LARGO_HASH = 64;

async function hashearClave(clave) {
  const sal = randomBytes(16); // sal aleatoria: dos contraseñas iguales dan hashes distintos, ya que ¿qué pasa si por casualidad 2 usuarios usan la misma contraseña?
  const hash = await scryptAsync(clave, sal, LARGO_HASH);
  return `${sal.toString('hex')}:${hash.toString('hex')}`;
}

async function verificarClave(clave, guardada) {
  const [salHex, hashHex] = String(guardada).split(':');
  if (!salHex || !hashHex) {
    return false;
  }
  const hashGuardado = Buffer.from(hashHex, 'hex');
  const hashNuevo = await scryptAsync(clave, Buffer.from(salHex, 'hex'), hashGuardado.length);
  //timingSafeEqual tarda lo mismo aunque los hashes difieran al principio o al final,
  //así nadie puede adivinar el hash midiendo el tiempo de respuesta.
  //las cosas que se le ocurre hacer a la gente... tienen mucho tiempo libre
  return timingSafeEqual(hashNuevo, hashGuardado);
}

module.exports = { hashearClave, verificarClave };