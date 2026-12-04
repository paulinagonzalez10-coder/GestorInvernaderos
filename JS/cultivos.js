// Listado de cultivos: filtro por tipo, orden por fecha, edición y eliminación.

document.addEventListener('alpine:init', () => {

    // Orden y filtro por tipo de los cultivos
    Alpine.data('filtroCultivos', () => ({
        filtroTipo: '',
        orden: 'fecha-asc',
        resultado: [], // cultivos que devuelve la API para el filtro y orden elegidos

        // El filtro por tipo y el orden se consultan al backend (lo pide el enunciado).
        init() {
            this.$watch('filtroTipo', () => this.consultar());
            this.$watch('orden', () => this.consultar());
            this.$watch('$store.datos.versionCultivos', () => this.consultar());
            this.$watch('$store.datos.cargando', () => this.consultar());
        },

        async consultar() {
            if (Alpine.store('datos').cargando) {
                return;
            }
            try {
                this.resultado = await Alpine.store('datos').consultarCultivos(this.filtroTipo, this.orden);
            } catch (err) {
                window.alert(`No se pudieron consultar los cultivos: ${err.message}`);
            }
        },

        // Tipos ordenados alfabéticamente, para el selector.
        get tipos() {
        const tipos = Alpine.store('datos').cultivos.map((c) => c.tipo);
        return [...new Set(tipos)].sort((a, b) => a.localeCompare(b, 'es'));
        },

        // Cultivos filtrados y ordenados por el backend.
        get cultivosVisibles() {
            return this.resultado;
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

        async guardarEdicion() {
        this.mensajeCultivo = '';
        if (!this.validarEdicion()) {
            return;
        }
        const nombre = this.formCultivo.nombre.trim();
        const cultivo = await Alpine.store('datos').actualizarCultivo(this.cultivoEditandoId, {
            nombre,
            tipo: this.formCultivo.tipo,
            fecha: this.formCultivo.fecha,
            estacional: this.formCultivo.estacional
        });
        if (!cultivo) {
            return; // el store ya mostró el error y el formulario queda abierto para corregir
        }
        this.mensajeCultivo = `Cultivo "${nombre}" actualizado.`;
        this.cancelarEdicion();
        },

        // Pide confirmación antes de borrar.
        async eliminarCultivo(cultivo) {
            const confirmar = window.confirm(`¿Eliminar el cultivo "${cultivo.nombre}"? Esta acción no se puede deshacer.`);
            if (!confirmar) {
                return;
            }
            if (this.cultivoEditandoId === cultivo.id) {
                this.cancelarEdicion();
            }
            if (!await Alpine.store('datos').eliminarCultivo(cultivo.id)) {
                return; // el store ya mostró el error
            }
            this.mensajeCultivo = `Cultivo "${cultivo.nombre}" eliminado.`;
        }
    }));

});