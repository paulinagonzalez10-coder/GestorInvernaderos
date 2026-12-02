const mongoose = require('mongoose');

//Dato captado por un sensor en una fecha.
const lecturaSchema = new mongoose.Schema({
    //Referencia por id al sensor que captó el dato.
    sensorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Sensor', required: true },
    //Nombre del sensor asociado: el enunciado lo pide como parte de cada dato.
    sensor: { type: String, required: true, trim: true },
    //Fecha de captación como texto AAAA-MM-DD, igual que la fecha de los cultivos.
    fecha: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/ },
    valor: { type: Number, required: true }
});

//Acelera la consulta del gráfico: las lecturas de un sensor ordenadas por fecha.
//otra query
lecturaSchema.index({ sensorId: 1, fecha: 1 });

module.exports = mongoose.model('Lectura', lecturaSchema, 'lecturas');
//Atlas debiera crear lecturas