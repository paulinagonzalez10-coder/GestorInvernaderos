(() => {
  const raiz = new URL('../', document.currentScript.src);

  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.href = new URL('manifest.json', raiz).href;
  document.head.appendChild(manifest);

  const colorTema = document.createElement('meta');
  colorTema.name = 'theme-color';
  colorTema.content = '#16834A';
  document.head.appendChild(colorTema);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register(new URL('sw.js', raiz).href)
      .catch((err) => console.warn('No se pudo registrar el service worker:', err));
  }
  //en otras palabras, no funciona con fetch
})();

//--------------------------------------------------------------------------------------------------------------------------------------------------------------

document.addEventListener('alpine:init', () => {

    const claveSesion = "invernadero: sesion";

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

    //Por lo visto, entre lo que busqué, como estamos usando alpine con CDN,
    //no se pueden leer los archivos json de forma local, por lo que se necesita una copia aquí
    //Ya en el servidor apache, no debería haber problemas, creo :/ 

    // Copia para no modificar los datos originales.
    const copiar = (lista) => JSON.parse(JSON.stringify(lista));

    //Posibles cambios en la sesión actual:
    let cambios = {};
    try{
        cambios = JSON.parse(sessionStorage.getItem(claveSesion)) || {};
    } catch (err) { //err de error
        cambios = {};
    }
    
    //Voy a cambiar los bloques if-else por tipo para que use una función mejor
    //Las listas de usuarios, cultivos, sensores y lecturas usan en teoría los mismo
    //Por lo que estos bloques son redundantes
    //además, 1000 líneas de código es mucho, hay que reducirlas.

    //function cargarLista(nombre)
    //Duevuelve la lista guardada en la sesión o, si no hay cambios guardados (null o indefinido)
    //devuelve una copia de los datos originales.

    function cargarLista(nombre){
        if (cambios[nombre] != null){
            return cambios[nombre];
        }
        else{
            return copiar(datosOriginales[nombre]);
        }
    }

    Alpine.store('datos', {
        usuarios: cargarLista('usuarios'), 
        lecturas: cargarLista('lecturas'),
        cultivos: cargarLista('cultivos'),
        sensores: cargarLista('sensores'),

        //guardarSesion para guardar todas las listas en la sesión actual
        //Permite que los cambios se mantengan al apasar de una vista a otra
        guardarSesion(){
            sessionStorage.setItem(claveSesion, JSON.stringify({
                usuarios: this.usuarios,
                lecturas: this.lecturas,
                cultivos: this.cultivos, 
                sensores: this.sensores
            }));
        },

        //cerrarSesion borra los cambios cuando se cierra la sesion
        cerrarSesion() {
            sessionStorage.removeItem(claveSesion);
        },

        // Clase CSS e icono según el estado de un sensor (se usa en varias vistas).
        //como la entidad html no se puede leer como string para que aparezca el logo
        //se usa el unicode aquí.
        visualEstado(estado) {
            if (estado === 'Activo') {
                return { clase: 'success-mark', icono: '\u{1F7E2}' };
            } else if (estado === 'Mantenimiento') {
                return { clase: 'warning-mark', icono: '\u26A0\uFE0F' };
            } else {
                return { clase: 'danger-mark', icono: '\u{1F534}' };
            }
        },

        // Texto de la columna Estacional de los cultivos.
        textoEstacional(estacional) {
            if (estacional) {
                return 'Si';
            } 
            else {
                return 'No';
            }
        },


        // Siguiente id disponible de una lista.
        siguienteId(lista) {
        return lista.reduce((max, r) => Math.max(max, r.id), 0) + 1;
        },


        // Métricas de una lista de lecturas: última, mínima, máxima y promedio.
        // Está en el store (y no en un componente) para poder reutilizarla en otras vistas, como el Dashboard.
        // Devuelve null si no hay lecturas.
        calcularMetricas(lecturas) {
            if (lecturas.length === 0) {
                return null;
            }

            // Se ordena una copia por fecha para no modificar la lista original.
            //como cuando se tienen punteros y archivos por referencia
            const ordenadas = [...lecturas].sort((a, b) => a.fecha.localeCompare(b.fecha));

            let minima = ordenadas[0];
            let maxima = ordenadas[0];
            let suma = 0;
            ordenadas.forEach((l) => {
                if (l.valor < minima.valor) {
                    minima = l;
                }
                if (l.valor > maxima.valor) {
                    maxima = l;
                }
                suma += l.valor;
            });

            return {
                ultima: ordenadas[ordenadas.length - 1],
                minima,
                maxima,
                // Number(...toFixed(2)) redondea a 2 decimales y quita ceros sobrantes (60.00 -> 60).
                promedio: Number((suma / ordenadas.length).toFixed(2)),
                cantidad: ordenadas.length
            };
        },


        //cultivo, usuarioId es provisorio hasta tener sesión real.
        //aquí el estado es false en vez de otra cosa porque puede estar desactivado o en mantenimiento
        agregarCultivo({ nombre, tipo, fecha, estacional = false, usuarioId = 1 }) {
        const cultivo = {
            id: this.siguienteId(this.cultivos),
            usuarioId,
            nombre,
            tipo,
            fecha,
            estacional
        };
        this.cultivos.push(cultivo);
        this.guardarSesion();
        return cultivo;
        },

        //sensor, usuarioId es provisorio hasta tener sesión real.
        agregarSensor({ nombre, descripcion, unidad, estado = 'Activo', usuarioId = 1 }) {
            const sensor = {
                id: this.siguienteId(this.sensores),
                usuarioId,
                nombre,
                descripcion,
                unidad,
                estado
            };
            this.sensores.push(sensor);
            this.guardarSesion();
            return sensor;
        },

        // Actualiza un cultivo existente (temporal).
        actualizarCultivo(id, datos) {
            const cultivo = this.cultivos.find((c) => c.id === id);
            if (cultivo) {
                Object.assign(cultivo, datos);
                this.guardarSesion();
            }
            return cultivo;
        },

        // Elimina un cultivo (temporal).
        eliminarCultivo(id) {
            this.cultivos = this.cultivos.filter((c) => c.id !== id);
            this.guardarSesion();
        },

        // Actualiza un sensor existente (temporal).
        actualizarSensor(id, datos) {
            const sensor = this.sensores.find((s) => s.id === id);
            if (sensor) {
                Object.assign(sensor, datos);
                this.guardarSesion();
            }
            return sensor;
        },

        // Elimina un sensor (temporal).
        eliminarSensor(id) {
            this.sensores = this.sensores.filter((s) => s.id !== id);
            this.guardarSesion();
        },

        // Alta de usuario (temporal). La clave inicial es 1234 y el rol, usuario.
        agregarUsuario({ nombre, correo, clave = '1234', rol = 'usuario' }) {
            const usuario = {
                id: this.siguienteId(this.usuarios),
                nombre,
                correo,
                clave,
                rol
            };
            this.usuarios.push(usuario);
            this.guardarSesion();
            return usuario;
        },

        // Actualiza nombre y correo de un usuario (temporal). La clave y el rol no cambian.
        actualizarUsuario(id, datos) {
            const usuario = this.usuarios.find((u) => u.id === id);
            if (usuario) {
                Object.assign(usuario, datos);
                this.guardarSesion();
            }
            return usuario;
        },

        // Elimina un usuario y, en cascada, sus cultivos, sensores y las lecturas de esos sensores.
        eliminarUsuario(id) {
            const nombresSensores = this.sensores
                .filter((s) => s.usuarioId === id)
                .map((s) => s.nombre);

            this.usuarios = this.usuarios.filter((u) => u.id !== id);
            this.cultivos = this.cultivos.filter((c) => c.usuarioId !== id);
            this.sensores = this.sensores.filter((s) => s.usuarioId !== id);
            this.lecturas = this.lecturas.filter((l) => !nombresSensores.includes(l.sensor));
            this.guardarSesion();
        }
    });

    // Resumen del dashboard: todos los números se calculan desde el store.
    Alpine.data('resumen', () => ({
        contarSensores(estado) {
            return Alpine.store('datos').sensores.filter((s) => s.estado === estado).length; //s de sensor 
        },

        get cultivosRegistrados() {
            return Alpine.store('datos').cultivos.length;
        },

        get sensoresActivos() {
            return this.contarSensores('Activo');
        },

        get sensoresMantenimiento() {
            return this.contarSensores('Mantenimiento');
        },

        get sensoresDesconectados() {
            return this.contarSensores('Desconectado');
        },

        get datosRecolectados() {
            return Alpine.store('datos').lecturas.length;
        },

        // Sensores que no están activos se muestran como alertas. !!(O^O)
        get alertas() {
            return Alpine.store('datos').sensores.filter((s) => s.estado !== 'Activo');
        }
    }));

    // Métricas del panel de administración. Usan las mismas definiciones que el
    // dashboard del usuario (cultivos, sensores y lecturas), para que los conteos coincidan.
    Alpine.data('resumenAdmin', () => ({
        get totalUsuarios() {
            // Se cuentan solo los usuarios con rol "usuario" (el administrador no tiene invernadero).
            return Alpine.store('datos').usuarios.filter((u) => u.rol !== 'admin').length;
        },

        // Cada usuario con rol "usuario" tiene un invernadero. No he pensado qué hacer si quisieran más de uno O-o
        get cantidadInvernaderos() {
            return this.totalUsuarios;
        },

        get totalCultivos() {
            return Alpine.store('datos').cultivos.length;
        },

        get totalSensores() {
            return Alpine.store('datos').sensores.length;
        },

        get datosRecolectados() {
            return Alpine.store('datos').lecturas.length;
        }
    }));

    // Orden y filtro por tipo de los cultivos
    Alpine.data('filtroCultivos', () => ({
        filtroTipo: '',
        orden: 'fecha-asc',

        // Tipos ordenados alfabéticamente, para el selector.
        get tipos() {
        const tipos = Alpine.store('datos').cultivos.map((c) => c.tipo);
        return [...new Set(tipos)].sort((a, b) => a.localeCompare(b, 'es'));
        },

        // Cultivos filtrados por tipo y ordenados por fecha (sin modificar el store).
        get cultivosVisibles() {
        const lista = Alpine.store('datos').cultivos
            .filter((c) => this.filtroTipo === '' || c.tipo === this.filtroTipo);

            lista.sort((a, b) => {
                // Las fechas en formato AAAA-MM-DD se comparan bien como texto c:
                let resultado = 0;
                if (a.fecha < b.fecha) {
                resultado = -1;
                } 
                else if (a.fecha > b.fecha) {
                resultado = 1;
                }

                // Para orden descendente se invierte el resultado.
                if (this.orden === 'fecha-desc') {
                resultado = -resultado;
                }
                return resultado;
            });
        return lista;
        },

        limpiarFiltro() {
            this.filtroTipo = '';
        },

        // Edición de cultivos: el formulario se muestra bajo la tabla.
        cultivoEditandoId: null,
        formCultivo: { nombre: '', tipo: '', fecha: '', estacional: false },
        erroresCultivo: {},
        mensajeCultivo: '',

        iniciarEdicion(cultivo) {
            this.cultivoEditandoId = cultivo.id;
            this.formCultivo = {
                nombre: cultivo.nombre,
                tipo: cultivo.tipo,
                fecha: cultivo.fecha,
                estacional: cultivo.estacional
        };
        this.erroresCultivo = {};
        this.mensajeCultivo = '';
        },

        cancelarEdicion() {
        this.cultivoEditandoId = null;
        this.erroresCultivo = {};
        },

        validarEdicion() {
        const c = this.formCultivo;
        const errores = {};

        if (!c.nombre.trim()) {
            errores.nombre = 'Ingresa el nombre del cultivo.';
        }
        if (!c.tipo.trim()) {
            errores.tipo = 'Ingresa el tipo de cultivo (por ejemplo, Flor o Alimentario).';
        }
        if (!c.fecha) {
            errores.fecha = 'Selecciona la fecha de cultivo.';
        }

        this.erroresCultivo = errores;
        return Object.keys(errores).length === 0;
        },

        guardarEdicion() {
        this.mensajeCultivo = '';
        if (!this.validarEdicion()) {
            return;
        }
        const nombre = this.formCultivo.nombre.trim();
        Alpine.store('datos').actualizarCultivo(this.cultivoEditandoId, {
            nombre,
            tipo: this.formCultivo.tipo.trim(),
            fecha: this.formCultivo.fecha,
            estacional: this.formCultivo.estacional
        });
        this.mensajeCultivo = `Cultivo "${nombre}" actualizado.`;
        this.cancelarEdicion();
        },

        // Pide confirmación antes de borrar.
        eliminarCultivo(cultivo) {
            const confirmar = window.confirm(`¿Eliminar el cultivo "${cultivo.nombre}"? Esta acción no se puede deshacer.`);
            if (!confirmar) {
                return;
            }
            if (this.cultivoEditandoId === cultivo.id) {
                this.cancelarEdicion();
            }
            Alpine.store('datos').eliminarCultivo(cultivo.id);
            this.mensajeCultivo = `Cultivo "${cultivo.nombre}" eliminado.`;
        }
    }));

    // Edición y eliminación de sensores (simulada). El nombre no se
    // cambia porque las lecturas se relacionan con el sensor por ese nombre.
    Alpine.data('edicionSensores', () => ({
        sensorEditandoId: null,
        nombreSensor: '',
        formSensor: { descripcion: '', unidad: '', estado: 'Activo' },
        erroresSensor: {},
        mensajeSensor: '',

        iniciarEdicion(sensor) {
            this.sensorEditandoId = sensor.id;
            this.nombreSensor = sensor.nombre;
            this.formSensor = {
                descripcion: sensor.descripcion,
                unidad: sensor.unidad,
                estado: sensor.estado
            };
        this.erroresSensor = {};
        this.mensajeSensor = '';
        },

        cancelarEdicion() {
            this.sensorEditandoId = null;
            this.erroresSensor = {};
        },

        validarEdicion() {
            const s = this.formSensor;
            const errores = {};

            if (!s.descripcion.trim()) {
                errores.descripcion = 'Ingresa una descripción del sensor.';
            }
            if (!s.unidad.trim()) {
                errores.unidad = 'Ingresa la unidad que mide el sensor (por ejemplo, °C o pH).';
            }

            this.erroresSensor = errores;
            return Object.keys(errores).length === 0;
        },

        guardarEdicion() {
            this.mensajeSensor = '';
             if (!this.validarEdicion()) {
                return;
            }
            Alpine.store('datos').actualizarSensor(this.sensorEditandoId, {
                descripcion: this.formSensor.descripcion.trim(),
                unidad: this.formSensor.unidad.trim(),
                estado: this.formSensor.estado
            });
            this.mensajeSensor = `Sensor "${this.nombreSensor}" actualizado.`;
            this.cancelarEdicion();
        },

        // Pide confirmación antes de borrar.
        eliminarSensor(sensor) {
        const confirmar = window.confirm(`¿Eliminar el sensor "${sensor.nombre}"? Esta acción no se puede deshacer.`);
        if (!confirmar) {
            return;
        }
        if (this.sensorEditandoId === sensor.id) {
            this.cancelarEdicion();
        }
        Alpine.store('datos').eliminarSensor(sensor.id);
        this.mensajeSensor = `Sensor "${sensor.nombre}" eliminado.`;
        }
    }));


    // Administración de usuarios: listado con conteos, eliminación con confirmación
    // y alta de usuario nuevo (todo simulado sobre el store).
    Alpine.data('adminUsuarios', () => ({
        mostrarForm: false,
        nuevo: { nombre: '', correo: '' },
        erroresUsuario: {},
        mensajeUsuario: '',

        // Edición de usuarios: el formulario se muestra bajo la tabla.
        editandoId: null,
        nombreEditando: '',
        formEditar: { nombre: '', correo: '' },
        erroresEditar: {},

        contarCultivos(usuarioId) {
            return Alpine.store('datos').cultivos.filter((c) => c.usuarioId === usuarioId).length;
        },

        contarSensores(usuarioId) {
            return Alpine.store('datos').sensores.filter((s) => s.usuarioId === usuarioId).length;
        },

        abrirFormulario() {
            this.cancelarEdicion();
            this.mostrarForm = true;
            this.mensajeUsuario = '';
        },

        cancelarAlta() {
            this.mostrarForm = false;
            this.nuevo = { nombre: '', correo: '' };
            this.erroresUsuario = {};
        },

        validarAlta() {
            const nombre = this.nuevo.nombre.trim();
            const correo = this.nuevo.correo.trim();
            const errores = {};

            if (!nombre) {
                errores.nombre = 'Ingresa el nombre del usuario.';
            }

            if (!correo) {
                errores.correo = 'Ingresa el correo electrónico del usuario.';
            } 
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
                errores.correo = 'El correo no tiene un formato válido.';
            } 
            else if (Alpine.store('datos').usuarios.some((u) => u.correo.toLowerCase() === correo.toLowerCase())) {
                errores.correo = 'Ya existe un usuario con ese correo.';
            }
            this.erroresUsuario = errores;
            return Object.keys(errores).length === 0;
        },

        crearUsuario() {
            this.mensajeUsuario = '';
            if (!this.validarAlta()) {
                return;
            }
            const nombre = this.nuevo.nombre.trim();
            const correo = this.nuevo.correo.trim();
            Alpine.store('datos').agregarUsuario({ nombre, correo });
                this.mensajeUsuario = `Usuario "${nombre}" creado. Su clave inicial es 1234.`;
                this.cancelarAlta();
        },

        iniciarEdicion(usuario) {
            this.cancelarAlta();
            this.editandoId = usuario.id;
            this.nombreEditando = usuario.nombre;
            this.formEditar = { nombre: usuario.nombre, correo: usuario.correo };
            this.erroresEditar = {};
            this.mensajeUsuario = '';
        },

        cancelarEdicion() {
            this.editandoId = null;
            this.erroresEditar = {};
        },

        validarEdicion() {
            const nombre = this.formEditar.nombre.trim();
            const correo = this.formEditar.correo.trim();
            const errores = {};

            if (!nombre) {
                errores.nombre = 'Ingresa el nombre del usuario.';
            }

            if (!correo) {
                errores.correo = 'Ingresa el correo electrónico del usuario.';
            } 
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
                errores.correo = 'El correo no tiene un formato válido.';
            } 
            else if (Alpine.store('datos').usuarios.some((u) => u.id !== this.editandoId && u.correo.toLowerCase() === correo.toLowerCase())) {
                errores.correo = 'Ya existe otro usuario con ese correo.';
            }

            this.erroresEditar = errores;
            return Object.keys(errores).length === 0;
        },

        guardarEdicion() {
            this.mensajeUsuario = '';
            if (!this.validarEdicion()) {
                return;
            }
            const nombre = this.formEditar.nombre.trim();
            const correo = this.formEditar.correo.trim();
            Alpine.store('datos').actualizarUsuario(this.editandoId, { nombre, correo });
                this.mensajeUsuario = `Usuario "${nombre}" actualizado.`;
                this.cancelarEdicion();
        },

        // Pide confirmación antes de borrar. El administrador no se puede eliminar.
        eliminarUsuario(usuario) {
            if (usuario.rol === 'admin') {
                this.mensajeUsuario = 'No se puede eliminar al administrador.';
                return;
            }
            const confirmar = window.confirm(`¿Eliminar al usuario "${usuario.nombre}"? También se borrarán sus cultivos y sensores. Esta acción no se puede deshacer.`);
            if (!confirmar) {
                return;
            }
            if (this.editandoId === usuario.id) {
                this.cancelarEdicion();
            }
            Alpine.store('datos').eliminarUsuario(usuario.id);
                this.mensajeUsuario = `Usuario "${usuario.nombre}" eliminado.`;
        }
    }));

    // Consulta global de cultivos y sensores de todos los usuarios, con filtro por usuario.
    //Cada filtro nuevo es sufrir :c
    Alpine.data('invernaderosGlobal', () => ({
        usuarioId: '',

        nombreUsuario(id) {
            const usuario = Alpine.store('datos').usuarios.find((u) => u.id === id);
            if (usuario) {
                return usuario.nombre;
            } 
            else {
                return '';
            }
        },

        // Lista unificada de cultivos y sensores, con propietario y estado para la tabla.
        get recursos() {
            const store = Alpine.store('datos');
            const lista = [];

            store.cultivos.forEach((c) => {
                lista.push({
                    clave: `c${c.id}`,
                    usuarioId: c.usuarioId,
                    propietario: this.nombreUsuario(c.usuarioId),
                    recurso: c.nombre,
                    tipo: `Cultivo (${c.tipo})`,
                    estado: '—',
                    clase: ''
                });
            });

            store.sensores.forEach((s) => {
                lista.push({
                    clave: `s${s.id}`,
                    usuarioId: s.usuarioId,
                    propietario: this.nombreUsuario(s.usuarioId),
                    recurso: s.nombre,
                    tipo: `Sensor (${s.unidad})`,
                    estado: s.estado,
                    clase: store.visualEstado(s.estado).clase
                });
            });

            return lista;
        },

        // Recursos del usuario elegido en el filtro (o todos si no hay filtro).
        get recursosVisibles() {
            if (this.usuarioId === '') {
                return this.recursos;
            } 
            else {
                const id = Number(this.usuarioId);
                return this.recursos.filter((r) => r.usuarioId === id); //r de recursos
            }
        }
    }));


    //-------------------------------------------------------------------------------------------------------------------------------------------------
    //Componente para el formulario de login.html
    //Busca el correo ingresado entre los usuarios registrados y redirige a la opágina de inicio que 
    //corresponda según su rol: admin->admin-dashboard.html y usuario->dashboard.html
    Alpine.data('login', () => ({
        correo: '',
        clave: '',
        error: '',
        errores: {},

        //validar() --> valida que lo que se escribe esté correcto
        validar() {
            this.errores = {};
            const correo = this.correo.trim();

            if (!correo) {
                this.errores.correo = 'Ingresa tu correo electrónico.';
            } 
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
                this.errores.correo = 'El correo no tiene un formato válido.';
            }

            if (!this.clave) {
                this.errores.clave = 'Ingresa tu contraseña.';
            } 
            else if (this.clave.length < 4) {
                this.errores.clave = 'La contraseña debe tener al menos 4 caracteres.';
            }

            return Object.keys(this.errores).length === 0;
        },

        // Devuelve 'true' o 'false' para aria-invalid, según si el campo tiene error.
        ariaInvalido(campo) {
            if (this.errores[campo]) {
                return 'true';
            } 
            else {
                return 'false';
            }
        },

        ingresar() {
            this.error = '';
            if (!this.validar()) {
                return;
            }


            const correo = this.correo.trim().toLowerCase(); //para que si se escribe en mayúsculas igual funcione
            const usuario = Alpine.store('datos').usuarios.find(
                (u) => u.correo.toLowerCase() === correo && u.clave === this.clave //u de usuario
            );

            if(!usuario) {
                this.error = 'Correo o contraseña ingresado incorrecto.';
                return;
            }

            //Rutas para las vistas por rol.

            if(usuario.rol === 'admin'){
                window.location.href = 'Admin/admin-dashboard.html';
            }
            else{
                window.location.href = 'Usuario/dashboard.html';
            }
        }
    }));

    // Componente para el formulario de cultivo y sensor.
    //Valida los campos y guarda el registro en el store.
    Alpine.data('crearRegistro', () => ({
        tipo: 'cultivo',
        exito: '',
        errores: {},
        cultivo: { nombre: '', tipo: '', fecha: '', estacional: false },
        sensor: { nombre: '', descripcion: '', unidad: '', estado: 'Activo' },

        // Al cambiar de formulario se limpian errores y mensajes anteriores.
        cambiarTipo() {
        this.errores = {};
        this.exito = '';
        },

        validarCultivo() {
        const c = this.cultivo; //c de cultivo
        const errores = {};

        if (!c.nombre.trim()) {
            errores.nombre = 'Ingresa el nombre del cultivo.';
        }
        if (!c.tipo.trim()) {
            errores.tipo = 'Ingresa el tipo de cultivo (por ejemplo, Flor o Alimentario).';
        }
        if (!c.fecha) {
            errores.fecha = 'Selecciona la fecha de cultivo.';
        }

        this.errores = errores;
        return Object.keys(errores).length === 0;
        },

        validarSensor() {
            const s = this.sensor; //s de sensor
            const nombre = s.nombre.trim();
            const errores = {};

            if (!nombre) {
                errores.nombre = 'Ingresa el nombre del sensor.';
            } 
            else if (!/^[A-Za-z0-9_]+$/.test(nombre)) {
                errores.nombre = 'Usa solo letras, números y guion bajo (_). Ejemplo: Juan_Temperatura_2.';
            } 
            else if (Alpine.store('datos').sensores.some((x) => x.nombre.toLowerCase() === nombre.toLowerCase())) {
                errores.nombre = 'Ya existe un sensor con ese nombre. Elige otro.';
            }
            if (!s.descripcion.trim()) {
                errores.descripcion = 'Ingresa una descripción del sensor.';
            }
            if (!s.unidad.trim()) {
                errores.unidad = 'Ingresa la unidad que mide el sensor (por ejemplo, °C o pH).';
            }

            this.errores = errores;
            return Object.keys(errores).length === 0;
            },

        enviarCultivo() {
            this.exito = '';
            if (!this.validarCultivo()) {
                return;
            }
            const nombre = this.cultivo.nombre.trim();
            Alpine.store('datos').agregarCultivo({
                nombre,
                tipo: this.cultivo.tipo.trim(),
                fecha: this.cultivo.fecha,
                estacional: this.cultivo.estacional
            });
            this.cultivo = { nombre: '', tipo: '', fecha: '', estacional: false };
            this.exito = `Cultivo "${nombre}" creado.`;
        },

        enviarSensor() {
            this.exito = '';
            if (!this.validarSensor()) {
                return;
            }
            const nombre = this.sensor.nombre.trim();
            Alpine.store('datos').agregarSensor({
                nombre,
                descripcion: this.sensor.descripcion.trim(),
                unidad: this.sensor.unidad.trim(),
                estado: this.sensor.estado
            });
            this.sensor = { nombre: '', descripcion: '', unidad: '', estado: 'Activo' };
            this.exito = `Sensor "${nombre}" creado.`;
        }
    }));

    //----------------------------------------------------------------------------------------------------------------------------------

    // Estadísticas: gráfico (Chart.js) y tabla de lecturas por sensor, generados desde el store.
    Alpine.data('estadisticas', () => ({
        sensorNombre: '',
        limite: '10',

        init() {
            const primero = this.sensoresConLecturas[0];
            this.sensorNombre = primero ? primero.nombre : '';

            // $nextTick espera a que Alpine termine de dibujar la vista (y exista el <canvas>).
            this.$nextTick(() => this.dibujarGrafico());

            // Cada vez que cambia el sensor o la cantidad de registros, se actualiza el gráfico.
            this.$watch('sensorNombre', () => this.actualizarGrafico());
            this.$watch('limite', () => this.actualizarGrafico());
        },

        // Sensores que tienen al menos una lectura.
        get sensoresConLecturas() {
            const store = Alpine.store('datos');
            const conLecturas = new Set(store.lecturas.map((l) => l.sensor));
            return store.sensores.filter((s) => conLecturas.has(s.nombre));
        },

        get sensorActual() {
            return this.sensoresConLecturas.find((s) => s.nombre === this.sensorNombre) || null;
        },

        get unidad() {
            return this.sensorActual ? this.sensorActual.unidad : '';
        },

        get tituloGrafico() {
            return this.sensorActual ? `Lecturas de ${this.sensorActual.nombre}` : 'Sin lecturas';
        },

        // Lecturas del sensor elegido, en orden cronológico, limitadas a las últimas N.
        get lecturasGrafico() {
            return Alpine.store('datos').lecturas
            .filter((l) => l.sensor === this.sensorNombre)
            .sort((a, b) => a.fecha.localeCompare(b.fecha))
            .slice(-Number(this.limite));
        },

        // Tabla: las más recientes primero.
        get lecturasTabla() {
            return [...this.lecturasGrafico].reverse();
        },

        // Resumen de las lecturas que se están mostrando (sigue el selector "Mostrar últimos").
        get metricas() {
            return Alpine.store('datos').calcularMetricas(this.lecturasGrafico);
        },

        // Convierte AAAA-MM-DD a DD-MM-AAAA.
        formatearFecha(fecha) {
            const [anio, mes, dia] = fecha.split('-');
            return `${dia}-${mes}-${anio}`;
            //pensar que esto antes era un ejercicio completo evaluado en progra
        },

        // Lee un color definido en global.css (:root), para que el gráfico use la paleta de la página.
        colorCss(variable, respaldo) {
            const valor = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
            return valor || respaldo;
        },

        // Crea el gráfico de líneas la primera vez.
        // La instancia NO se guarda en el componente: Alpine envuelve sus datos en un Proxy y
        // Chart.js falla dentro de uno. Para recuperarla se usa Chart.getChart(canvas).
        dibujarGrafico() {
            // Si el CDN de Chart.js no cargó (por ejemplo, sin internet), la tabla sigue funcionando.
            if (typeof Chart === 'undefined') {
                console.warn('Chart.js no está disponible; solo se muestra la tabla.');
                return;
            }

            const verde = this.colorCss('--color-primary', '#16834A');
            const verdeOscuro = this.colorCss('--color-primary-dark', '#105C34');
            const colorTexto = this.colorCss('--color-text', '#20352A');

            new Chart(this.$refs.lienzo, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: '',
                        data: [],
                        borderColor: verde,
                        backgroundColor: verde + '26', // mismo verde con transparencia (26 en hexadecimal ≈ 15%)
                        pointBackgroundColor: verdeOscuro,
                        pointRadius: 5,
                        pointHoverRadius: 7,
                        borderWidth: 3,
                        tension: 0.3, // suaviza la línea entre puntos
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false, // el alto lo define el CSS (.chart-lienzo)
                    plugins: {
                        legend: { display: false }, // el título ya está en el <figcaption>
                        tooltip: {
                            callbacks: {
                                label: (ctx) => `${ctx.parsed.y} ${this.unidad}`
                            }
                        }
                    },
                    scales: {
                        x: {
                            title: { display: true, text: 'Fecha', color: colorTexto },
                            ticks: { color: colorTexto }
                        },
                        y: {
                            title: { display: true, text: 'Valor', color: colorTexto },
                            ticks: { color: colorTexto }
                        }
                    }
                }
            });

            this.actualizarGrafico();
        },

        // Reemplaza los datos del gráfico con las lecturas del sensor elegido.
        actualizarGrafico() {
            if (typeof Chart === 'undefined') {
                return;
            }
            const grafico = Chart.getChart(this.$refs.lienzo);
            if (!grafico) {
                return;
            }
            const lecturas = this.lecturasGrafico;
            grafico.data.labels = lecturas.map((l) => this.formatearFecha(l.fecha));
            grafico.data.datasets[0].data = lecturas.map((l) => l.valor);
            grafico.data.datasets[0].label = this.sensorNombre;
            grafico.options.scales.y.title.text = this.unidad ? `Valor (${this.unidad})` : 'Valor';
            grafico.update();
        }
    }));

    //-----------------------------------------------------------------------------------------------------------------------------------------------------------------------

    //Restauración de valores iniciales en los datos al cverrar sesión

    document.addEventListener('click', (e) => { //e de evento
        if(e.target.closest('.button-logout')){
            sessionStorage.removeItem(claveSesion);
        }
    });
});