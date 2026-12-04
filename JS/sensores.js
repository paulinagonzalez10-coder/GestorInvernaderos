// Listado de sensores: edición y eliminación.

document.addEventListener('alpine:init', () => {

    // Edición y eliminación de sensores. Si cambia el nombre, el backend
    // también renombra sus lecturas (en cascada).
    Alpine.data('edicionSensores', () => ({
        sensorEditandoId: null,
        nombreSensor: '',
        formSensor: { nombre: '', descripcion: '', unidad: '', estado: 'Activo' },
        erroresSensor: {},
        mensajeSensor: '',

        iniciarEdicion(sensor) {
            this.sensorEditandoId = sensor.id;
            this.nombreSensor = sensor.nombre;
            this.formSensor = {
                nombre: sensor.nombre,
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
            const nombre = s.nombre.trim();

            if (!nombre) {
                errores.nombre = 'Ingresa el nombre del sensor.';
            }
            else if (Alpine.store('datos').sensores.some((otro) => otro.id !== this.sensorEditandoId && otro.nombre.toLowerCase() === nombre.toLowerCase())) {
                errores.nombre = 'Ya tienes un sensor con ese nombre. Elige otro.';
            }
            if (!s.descripcion.trim()) {
                errores.descripcion = 'Ingresa una descripción del sensor.';
            }
            if (!s.unidad.trim()) {
                errores.unidad = 'Ingresa la unidad que mide el sensor (por ejemplo, °C o pH).';
            }

            this.erroresSensor = errores;
            return Object.keys(errores).length === 0;
        },

        async guardarEdicion() {
            this.mensajeSensor = '';
             if (!this.validarEdicion()) {
                return;
            }
            const sensor = await Alpine.store('datos').actualizarSensor(this.sensorEditandoId, {
                nombre: this.formSensor.nombre.trim(),
                descripcion: this.formSensor.descripcion.trim(),
                unidad: this.formSensor.unidad.trim(),
                estado: this.formSensor.estado
            });
            if (!sensor) {
                return; // el store ya mostró el error
            }
            this.mensajeSensor = `Sensor "${sensor.nombre}" actualizado.`;
            this.cancelarEdicion();
        },

        // Pide confirmación antes de borrar.
        async eliminarSensor(sensor) {
        const confirmar = window.confirm(`¿Eliminar el sensor "${sensor.nombre}"? Esta acción no se puede deshacer.`);
        if (!confirmar) {
            return;
        }
        if (this.sensorEditandoId === sensor.id) {
            this.cancelarEdicion();
        }
        if (!await Alpine.store('datos').eliminarSensor(sensor.id)) {
            return; // el store ya mostró el error
        }
        this.mensajeSensor = `Sensor "${sensor.nombre}" eliminado.`;
        }
    }));
});
