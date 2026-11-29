// Datos de prueba del frontend. Se declaran fuera de cualquier función para que
// store.js pueda leer "datosOriginales" (los scripts normales comparten el ámbito global).
// Después estos datos vendrán de la base de datos en MongoDB.

const datosOriginales = {
    usuarios: [
    { id: 1, nombre: 'Juan Calquín', correo: 'juan.calquin@mail.udp.cl', clave: '1234', rol: 'usuario' },
    { id: 2, nombre: 'Paulina González', correo: 'paulina.gonzalez10@mail.udp.cl', clave: '1234', rol: 'usuario' },
    { id: 3, nombre: 'Diego Guzmán', correo: 'diego.guzman@mail.udp.cl', clave: '1234', rol: 'usuario' },
    { id: 4, nombre: 'Administrador', correo: 'admin@mail.udp.cl', clave: 'admin123', rol: 'admin' }
    ],

    cultivos: [
    { id: 1, usuarioId: 1, nombre: 'Cardenal', tipo: 'Flor', fecha: '2026-03-15', estacional: true },
    { id: 2, usuarioId: 1, nombre: 'Canelo', tipo: 'Árbol', fecha: '2026-01-10', estacional: false },
    { id: 3, usuarioId: 2, nombre: 'Tomate Cherry', tipo: 'Alimentario', fecha: '2026-05-20', estacional: true },
    { id: 4, usuarioId: 2, nombre: 'Nomeolvides', tipo: 'Flor', fecha: '2026-04-02', estacional: true },
    { id: 5, usuarioId: 2, nombre: 'Maitén', tipo: 'Árbol', fecha: '2025-11-25', estacional: false },
    { id: 6, usuarioId: 3, nombre: 'papa', tipo: 'Alimentario', fecha: '2026-06-08', estacional: true },
    { id: 7, usuarioId: 3, nombre: 'Quillay', tipo: 'Árbol', fecha: '2026-09-30', estacional: false }
    ],

    sensores: [
    { id: 1, usuarioId: 1, nombre: 'Juan_Humedad_Suelo_1', descripcion: 'Humedad del suelo en la zona 1', unidad: 'm^3/m^3', estado: 'Activo' },
    { id: 2, usuarioId: 1, nombre: 'Juan_Acidez_Suelo_1', descripcion: 'Acidez del suelo en la zona 1', unidad: 'pH', estado: 'Activo' },
    { id: 3, usuarioId: 1, nombre: 'Juan_Temperatura_1', descripcion: 'Temperatura del ambiente en la zona 1', unidad: '°C', estado: 'Activo' },
    { id: 4, usuarioId: 2, nombre: 'Paulina_Humedad_Suelo_1', descripcion: 'Humedad del suelo en la zona 1', unidad: 'm^3/m^3', estado: 'Activo' },
    { id: 5, usuarioId: 2, nombre: 'Paulina_Temperatura_1', descripcion: 'Temperatura del ambiente en la zona 1', unidad: '°C', estado: 'Activo' },
    { id: 6, usuarioId: 2, nombre: 'Paulina_Humedad_Ambiente_1', descripcion: 'Humedad del aire en la zona 1', unidad: '%HR', estado: 'Activo' },
    { id: 7, usuarioId: 2, nombre: 'Paulina_Acidez_Suelo_1', descripcion: 'Acidez del suelo en la zona 1', unidad: 'pH', estado: 'Desconectado' },
    { id: 8, usuarioId: 3, nombre: 'Diego_Humedad_Suelo_1', descripcion: 'Humedad del suelo en la zona 1', unidad: 'm^3/m^3', estado: 'Mantenimiento' },
    { id: 9, usuarioId: 3, nombre: 'Diego_Temperatura_1', descripcion: 'Temperatura del ambiente en la zona 1', unidad: '°C', estado: 'Activo' }
    ],

    lecturas: [
    { sensor: 'Juan_Temperatura_1', fecha: '2026-10-27', valor: 19.5 },
    { sensor: 'Juan_Temperatura_1', fecha: '2026-10-28', valor: 22.0 },
    { sensor: 'Juan_Temperatura_1', fecha: '2026-10-29', valor: 21.0 },
    { sensor: 'Juan_Acidez_Suelo_1', fecha: '2026-10-27', valor: 6.4 },
    { sensor: 'Juan_Acidez_Suelo_1', fecha: '2026-10-28', valor: 6.6 },
    { sensor: 'Juan_Acidez_Suelo_1', fecha: '2026-10-29', valor: 6.5 },
    { sensor: 'Juan_Humedad_Suelo_1', fecha: '2026-10-27', valor: 0.35 },
    { sensor: 'Juan_Humedad_Suelo_1', fecha: '2026-10-28', valor: 0.32 },
    { sensor: 'Juan_Humedad_Suelo_1', fecha: '2026-10-29', valor: 0.30 },
    { sensor: 'Paulina_Humedad_Ambiente_1', fecha: '2026-10-27', valor: 58 },
    { sensor: 'Paulina_Humedad_Ambiente_1', fecha: '2026-10-28', valor: 62 },
    { sensor: 'Paulina_Humedad_Ambiente_1', fecha: '2026-10-29', valor: 60 }
    ]
    };


