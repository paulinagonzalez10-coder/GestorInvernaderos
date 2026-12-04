// Store global 'datos': listas de usuarios, cultivos, sensores y lecturas, guardado en la sesión
// y funciones para agregar, editar y eliminar. Lo usan todas las vistas.
// Requiere que datos-prueba.js se cargue antes.

document.addEventListener('alpine:init', () => {

    // Dirección de la API. En el servidor, Apache redirige /api/ a la API (puerto 3000).
    // En desarrollo (Live Server en el puerto 5500 o abriendo el archivo) se llama directo a la API.
    const API = (location.port === '5500' || location.protocol === 'file:') ? 'http://localhost:3000' : '/api';

    // Access token: vive solo en esta variable (no en localStorage), como en la ayudantía.
    // Al cambiar de página se pierde y se pide uno nuevo con /auth/refresh (la cookie viaja sola).
    let accessToken = null;

    // Página de login, relativa a la vista actual (Vistas/login.html).
    const esLogin = location.pathname.endsWith('login.html');
    const urlLogin = esLogin ? 'login.html' : '../login.html';

    async function refrescarSesion() {
        const respuesta = await fetch(`${API}/auth/refresh`, { method: 'POST', credentials: 'include' });
        if (!respuesta.ok) {
            return null;
        }
        const datos = await respuesta.json();
        accessToken = datos.accessToken;
        return datos.usuario;
    }

    // Hace una solicitud a la API con el token. Si el token venció, pide uno nuevo y reintenta una vez.
    async function pedir(ruta, opciones = {}, reintento = true) {
        const respuesta = await fetch(`${API}${ruta}`, {
            method: opciones.method || 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
            },
            body: opciones.body ? JSON.stringify(opciones.body) : undefined
        });
        const datos = await respuesta.json().catch(() => ({}));

        if (respuesta.status === 401 && reintento && datos.code === 'TOKEN_EXPIRED' && await refrescarSesion()) {
            return pedir(ruta, opciones, false);
        }
        if (!respuesta.ok) {
            // Los errores de validación del backend vienen en "errores"; si no, en "message".
            const detalle = Array.isArray(datos.errores) ? `: ${datos.errores.join(', ')}` : '';
            throw new Error((datos.message || 'Error al comunicarse con el servidor') + detalle);
        }
        return datos;
    }

    // MongoDB identifica los documentos con _id; las vistas usan "id".
    const conId = (doc) => ({ ...doc, id: doc._id });

    Alpine.store('datos', {
        usuario: null,     // usuario que inició sesión
        cargando: true,
        usuarios: [],
        cultivos: [],
        sensores: [],
        lecturas: [],
        totalLecturas: 0,
        versionCultivos: 0, // aumenta cada vez que cambian los cultivos (para volver a consultar el filtro)

        // Listas fijas de tipos: son las mismas que aceptan los modelos del backend
        // (Cultivo.js y Sensores.js). Las usan los selectores de Agregar e Invernadero.
        tiposCultivo: ['Alimentario', 'Flor', 'Árbol', 'Ornamental', 'Otro'],
        tiposSensor: ['Temperatura', 'Humedad ambiente', 'Humedad de suelo', 'pH de suelo', 'Luminosidad', 'CO2', 'Otro'],

        // Alpine ejecuta init() automáticamente al crear el store.
        async init() {
            if (esLogin) {
                this.cargando = false;
                return;
            }
            this.usuario = await refrescarSesion();
            if (!this.usuario) {
                location.href = urlLogin; // sin sesión: al login
                return;
            }
            // Cada rol solo puede ver sus vistas.
            const enVistaAdmin = location.pathname.includes('/Admin/');
            if (this.usuario.rol === 'admin' && !enVistaAdmin) {
                location.href = '../Admin/admin-dashboard.html';
                return;
            }
            if (this.usuario.rol !== 'admin' && enVistaAdmin) {
                location.href = '../Usuario/dashboard.html';
                return;
            }
            try {
                await this.cargarDatos();
            } catch (err) {
                window.alert(`No se pudieron cargar los datos: ${err.message}`);
            }
            this.cargando = false;
        },

        async cargarDatos() {
            if (this.usuario.rol === 'admin') {
                const datos = await pedir('/usuarios/datos-globales');
                this.usuarios = datos.usuarios.map(conId);
                this.cultivos = datos.cultivos.map(conId);
                this.sensores = datos.sensores.map(conId);
                this.totalLecturas = datos.totalLecturas;
                return;
            }
            this.cultivos = (await pedir('/cultivos')).map(conId);
            this.sensores = (await pedir('/sensores')).map(conId);
            // Lecturas de todos los sensores del usuario (para estadísticas y el resumen).
            const listas = await Promise.all(this.sensores.map((s) => pedir(`/sensores/${s.id}/lecturas?limite=500`)));
            this.lecturas = listas.flat();
            this.totalLecturas = this.lecturas.length;
        },

        // Filtro por tipo y orden por fecha hechos en el backend (lo pide el enunciado).
        async consultarCultivos(tipo, orden) {
            const parametros = new URLSearchParams({ orden });
            if (tipo) {
                parametros.set('tipo', tipo);
            }
            return (await pedir(`/cultivos?${parametros}`)).map(conId);
        },

        async iniciarSesion(correo, clave) {
            const datos = await pedir('/auth/login', { method: 'POST', body: { correo, clave } }, false);
            accessToken = datos.accessToken;
            this.usuario = datos.usuario;
            return datos.usuario;
        },

        // Muestra el error y vuelve a cargar los datos para que la vista refleje lo que hay en la base.
        async avisarError(accion, err) {
            window.alert(`No se pudo ${accion}: ${err.message}`);
            await this.cargarDatos().catch(() => {});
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


        // ---------- Cultivos ----------
        async agregarCultivo(datos) {
            try {
                const cultivo = conId(await pedir('/cultivos', { method: 'POST', body: datos }));
                this.cultivos.push(cultivo);
                this.versionCultivos++;
                return cultivo;
            } catch (err) {
                await this.avisarError('crear el cultivo', err);
                throw err;
            }
        },

        async actualizarCultivo(id, datos) {
            try {
                const cultivo = conId(await pedir(`/cultivos/${id}`, { method: 'PUT', body: datos }));
                this.cultivos = this.cultivos.map((c) => (c.id === id ? cultivo : c));
                this.versionCultivos++;
                return cultivo;
            } catch (err) {
                await this.avisarError('actualizar el cultivo', err);
            }
        },

        async eliminarCultivo(id) {
            try {
                await pedir(`/cultivos/${id}`, { method: 'DELETE' });
                this.cultivos = this.cultivos.filter((c) => c.id !== id);
                this.versionCultivos++;
                return true;
            } catch (err) {
                await this.avisarError('eliminar el cultivo', err);
            }
        },

        // ---------- Sensores ----------
        async agregarSensor(datos) {
            try {
                const sensor = conId(await pedir('/sensores', { method: 'POST', body: datos }));
                this.sensores.push(sensor);
                return sensor;
            } catch (err) {
                await this.avisarError('crear el sensor', err);
                throw err;
            }
        },

        async actualizarSensor(id, datos) {
            try {
                const anterior = this.sensores.find((s) => s.id === id);
                const sensor = conId(await pedir(`/sensores/${id}`, { method: 'PUT', body: datos }));
                this.sensores = this.sensores.map((s) => (s.id === id ? sensor : s));
                // Si cambió el nombre, el backend ya renombró sus lecturas: aquí se hace lo mismo.
                if (anterior && anterior.nombre !== sensor.nombre) {
                    this.lecturas.forEach((l) => { if (l.sensorId === id) l.sensor = sensor.nombre; });
                }
                return sensor;
            } catch (err) {
                await this.avisarError('actualizar el sensor', err);
            }
        },

        async eliminarSensor(id) {
            try {
                await pedir(`/sensores/${id}`, { method: 'DELETE' });
                this.sensores = this.sensores.filter((s) => s.id !== id);
                this.lecturas = this.lecturas.filter((l) => l.sensorId !== id);
                return true;
            } catch (err) {
                await this.avisarError('eliminar el sensor', err);
            }
        },

        // ---------- Usuarios (administrador) ----------
        // La contraseña inicial de los usuarios nuevos es 1234.
        async agregarUsuario({ nombre, correo, clave = '1234' }) {
            try {
                const usuario = conId(await pedir('/usuarios', { method: 'POST', body: { nombre, correo, clave } }));
                this.usuarios.push(usuario);
                return usuario;
            } catch (err) {
                await this.avisarError('crear el usuario', err);
            }
        },

        async actualizarUsuario(id, datos) {
            try {
                const usuario = conId(await pedir(`/usuarios/${id}`, { method: 'PUT', body: datos }));
                this.usuarios = this.usuarios.map((u) => (u.id === id ? usuario : u));
                return usuario;
            } catch (err) {
                await this.avisarError('actualizar el usuario', err);
            }
        },

        // El backend elimina en cascada sus cultivos, sensores y lecturas.
        async eliminarUsuario(id) {
            try {
                await pedir(`/usuarios/${id}`, { method: 'DELETE' });
                this.usuarios = this.usuarios.filter((u) => u.id !== id);
                this.cultivos = this.cultivos.filter((c) => c.usuarioId !== id);
                this.sensores = this.sensores.filter((s) => s.usuarioId !== id);
                return true;
            } catch (err) {
                await this.avisarError('eliminar el usuario', err);
            }
        }
    });

    // Cerrar sesión: avisa a la API para que borre el refresh token y la cookie.
    // keepalive permite que la solicitud termine aunque el navegador ya esté cambiando de página.
    document.addEventListener('click', (e) => { //e de evento
        if (e.target.closest('.button-logout')) {
            fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include', keepalive: true });
        }
    });

});
