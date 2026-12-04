// Lecturas de sensores: gráfico (Chart.js), tabla y resumen de la vista Estadísticas.

document.addEventListener('alpine:init', () => {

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

            // Los datos llegan desde la API después de que se crea el componente:
            // cuando terminan de cargar, se elige el primer sensor y se dibuja el gráfico.
            this.$watch('$store.datos.cargando', () => {
                if (!this.sensorNombre && this.sensoresConLecturas[0]) {
                    this.sensorNombre = this.sensoresConLecturas[0].nombre;
                }
                this.actualizarGrafico();
            });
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

        // Resumen de las lecturas que se están mostrando (respeta el selector "Mostrar últimos").
        get metricas() {
            return Alpine.store('datos').calcularMetricas(this.lecturasGrafico);
        },

        // Convierte AAAA-MM-DDTHH:MM a DD-MM-AAAA HH:MM (las lecturas ahora tienen hora).
        formatearFecha(fecha) {
            const [soloFecha, hora] = fecha.split('T');
            const [anio, mes, dia] = soloFecha.split('-');
            return hora ? `${dia}-${mes}-${anio} ${hora}` : `${dia}-${mes}-${anio}`;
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

});
