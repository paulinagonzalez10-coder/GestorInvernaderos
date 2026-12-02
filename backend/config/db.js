const mongoose = require('mongoose');

const conectarDB = async () => {
  try {
    // dbName: nombre de la base de datos dentro del cluster. 
    // Sin esto, si la cadena de conexión no trae un nombre, Mongoose guarda todo en una base de prueba.
    //lo que me recuerda, hay una base de datos de ejemplo en el Atlas llamada sample_mflix
    //es de peliculas de cine, no sé desde cuando está ahí (Paulina)
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: process.env.DB_NAME || 'gestor_invernaderos'
    });
    console.log('Conectado a MongoDB Atlas correctamente');
  } catch (error) {
    console.error('Error conectando a MongoDB Atlas:', error.message);
    process.exit(1);
  }
};

module.exports = conectarDB;