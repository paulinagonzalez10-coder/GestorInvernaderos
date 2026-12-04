// Store global 'datos': listas de usuarios, cultivos, sensores y lecturas, guardado en la sesión
// y funciones para agregar, editar y eliminar. Lo usan todas las vistas.
// Requiere que datos-prueba.js se cargue antes.

document.addEventListener('alpine:init', () => {

    const claveSesion = "invernadero: sesion";

    // Copia para no modificar los datos originales.
    const copiar = (lista) => JSON.parse(JSON.stringify(lista));

    //Posibles cambios en la sesión actual:
    let cambios = {};
    try{
        cambios = JSON.parse(sessionStorage.getItem(claveSesion)) || {};
    } catch (err) { //err de error
        cambios = {};
    }
    
    // Devuelve la lista guardada en la sesión o, si no hay cambios guardados
    // (null o indefinido), una copia de los datos originales.
    // Se usa la misma función para las cuatro listas en vez de repetir el if/else cuatro veces.
    function cargarLista(nombre) {
        if (cambios[nombre] != null) {
            return cambios[nombre];
        } 
        else {
            return copiar(datosOriginales[nombre]);
        }
    }

    Alpine.store('datos', {
        usuarios: cargarLista('usuarios'),
        lecturas: cargarLista('lecturas'),
        cultivos: cargarLista('cultivos'),
        sensores: cargarLista('sensores'),
        // Listas fijas de tipos: son las mismas que aceptan los modelos del backend
        // (Cultivo.js y Sensores.js). Las usan los selectores de Agregar e Invernadero.
        tiposCultivo: ['Alimentario', 'Flor', 'Árbol', 'Ornamental', 'Otro'],
        tiposSensor: ['Temperatura', 'Humedad ambiente', 'Humedad de suelo', 'pH de suelo', 'Luminosidad', 'CO2', 'Otro'],

        //guardarSesion guarda todas las listas en la sesión, para que los cambios
        //(del usuario y del administrador) se mantengan al pasar de una vista a otra.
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
        agregarSensor({ nombre, tipo = 'Otro', descripcion, unidad, estado = 'Activo', usuarioId = 1 }) {
            const sensor = {
                id: this.siguienteId(this.sensores),
                usuarioId,
                nombre,
                tipo,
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

    //Restauración de valores iniciales en los datos al cerrar sesión

    document.addEventListener('click', (e) => { //e de evento
        if(e.target.closest('.button-logout')){
            sessionStorage.removeItem(claveSesion);
        }
    });

});
