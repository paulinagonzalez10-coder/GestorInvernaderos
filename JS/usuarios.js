// Usuarios: inicio de sesión (login) y administración de cuentas (vista de administrador).

document.addEventListener('alpine:init', () => {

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

    //-----------------------------------------------------------------------------------------------------------------------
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

});
