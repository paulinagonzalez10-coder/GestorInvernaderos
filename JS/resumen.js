// Resúmenes del dashboard de usuario y de admin, y los invernaderos globales.

document.addEventListener('alpine:init', () => {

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
            return Alpine.store('datos').totalLecturas;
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
                // Los ids de MongoDB son texto, así que se comparan sin convertir a número.
                return this.recursos.filter((r) => r.usuarioId === this.usuarioId); //r de recursos
            }
        }
    }));

}); 