// Formulario de creación (cultivo o sensor) de la vista Agregar.

document.addEventListener('alpine:init', () => {

    // Componente para el formulario de cultivo y sensor.
    //Valida los campos y guarda el registro en el store.
    Alpine.data('crearRegistro', () => ({
        tipo: 'cultivo',
        exito: '',
        errores: {},
        cultivo: { nombre: '', tipo: '', fecha: '', estacional: false },
        sensor: { nombre: '', tipo: '', descripcion: '', unidad: '', estado: 'Activo' },

        //agregar.html muestra los errores con estos nombres. Como al cambiar de formulario
        //se limpian los errores (cambiarTipo), los dos pueden leer la misma lista.
        get erroresCultivo() {
            return this.errores;
        },
        get erroresSensor() {
            return this.errores;
        },

        // Valor de aria-invalid: le indica a los lectores de pantalla qué campo tiene error.
        ariaInvalido(errores, campo) {
            return errores[campo] ? 'true' : 'false';
        },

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
        if (!Alpine.store('datos').tiposCultivo.includes(c.tipo)) {
            errores.tipo = 'Selecciona el tipo de cultivo.';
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
            if (!Alpine.store('datos').tiposSensor.includes(s.tipo)) {
                errores.tipo = 'Selecciona el tipo de sensor.';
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

         async enviarCultivo() {
            this.exito = '';
            if (!this.validarCultivo()) {
                return;
            }
            const nombre = this.cultivo.nombre.trim();
            try {
                await Alpine.store('datos').agregarCultivo({
                nombre,
                tipo: this.cultivo.tipo,
                fecha: this.cultivo.fecha,
                estacional: this.cultivo.estacional
            });
            } catch (err) {
                return; // el store ya mostró el error
            }
            this.cultivo = { nombre: '', tipo: '', fecha: '', estacional: false };
            this.exito = `Cultivo "${nombre}" creado.`;
        },

        async enviarSensor() {
            this.exito = '';
            if (!this.validarSensor()) {
                return;
            }
            const nombre = this.sensor.nombre.trim();
            try {
                await Alpine.store('datos').agregarSensor({
                nombre,
                tipo: this.sensor.tipo,
                descripcion: this.sensor.descripcion.trim(),
                unidad: this.sensor.unidad.trim(),
                estado: this.sensor.estado
            });
            } catch (err) {
                return; // el store ya mostró el error
            }
            this.sensor = { nombre: '', tipo: '', descripcion: '', unidad: '', estado: 'Activo' };
            this.exito = `Sensor "${nombre}" creado.`;
        }
    }));

});
