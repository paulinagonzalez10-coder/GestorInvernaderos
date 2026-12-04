// Listado de sensores: edición y eliminación.

document.addEventListener('alpine:init', () => {

    // Edición y eliminación de sensores (simulada). El nombre no se
    // cambia porque las lecturas se relacionan con el sensor por ese nombre.
    Alpine.data('edicionSensores', () => ({
        sensorEditandoId: null,
        nombreSensor: '',
        formSensor: { tipo: 'Otro', descripcion: '', unidad: '', estado: 'Activo' },
        erroresSensor: {},
        mensajeSensor: '',

        iniciarEdicion(sensor) {
            this.sensorEditandoId = sensor.id;
            this.nombreSensor = sensor.nombre;
            this.formSensor = {
                tipo: sensor.tipo || 'Otro',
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

            if (!Alpine.store('datos').tiposSensor.includes(s.tipo)) {
                errores.tipo = 'Selecciona el tipo de sensor.';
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

        guardarEdicion() {
            this.mensajeSensor = '';
             if (!this.validarEdicion()) {
                return;
            }
            Alpine.store('datos').actualizarSensor(this.sensorEditandoId, {
                tipo: this.formSensor.tipo,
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
    
});
