// Listado de cultivos: filtro por tipo, orden por fecha, edición y eliminación.

document.addEventListener('alpine:init', () => {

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
        if (!Alpine.store('datos').tiposCultivo.includes(c.tipo)) {
            errores.tipo = 'Selecciona el tipo de cultivo.';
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
            tipo: this.formCultivo.tipo,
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

});
