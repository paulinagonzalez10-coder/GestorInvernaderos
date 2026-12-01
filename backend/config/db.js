const mongoose = require('mongoose');

const conectarDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a MongoDB Atlas correctamente');
  } catch (error) {
    console.error('Error conectando a MongoDB Atlas:', error.message);
    process.exit(1);
  }
};

module.exports = conectarDB;
