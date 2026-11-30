const mongoose = require('mongoose');

const connectDB = async () => {
    try {
    await mongoose.connect(process.env.MONGO_URI,);
    console.log('coenctado a mongodb correctamente');
    } catch (error) {
        console.log(  'Error al conectar a mongodb:', error.message);
    process.exit(1);
    }
};

module.exports = connectDB;