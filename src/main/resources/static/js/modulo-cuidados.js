document.addEventListener('DOMContentLoaded', () => {
    const contenedor = document.getElementById('contenido-cuidados');
    if (!contenedor) return;

    // Identificar el checkbox (switch) de "Cuidados con sonda vesical"
    function obtenerSwitchSondaVesical() {
        // Busca por ID común o por el contenedor que dice "Cuidados con sonda vesical"
        const porId = contenedor.querySelector('#chkSondaVesical, #sondaVesical, input[name*="vesical" i][type="checkbox"]');
        if (porId) return porId;

        const bloques = contenedor.querySelectorAll('div, label');
        for (const el of bloques) {
            if (el.textContent && el.textContent.includes('Cuidados con sonda vesical')) {
                const chk = el.querySelector('input[type="checkbox"]');
                if (chk) return chk;
            }
        }
        return null;
    }

    const chkSondaVesical = obtenerSwitchSondaVesical();

    // 1. Control exclusivo para la tarjeta "Cuidados con sonda vesical"
    function sincronizarSondaVesical() {
        if (!chkSondaVesical) return;

        // Sube hasta la tarjeta blanca que contiene tanto "Fecha cambio" como "Irrigación de sonda vesical con"
        let tarjetaVesical = chkSondaVesical.parentElement;
        while (tarjetaVesical && tarjetaVesical !== contenedor) {
            if (tarjetaVesical.textContent.includes('Irrigación de sonda vesical')) {
                break;
            }
            tarjetaVesical = tarjetaVesical.parentElement;
        }

        if (!tarjetaVesical || tarjetaVesical === contenedor) return;

        const camposVesical = tarjetaVesical.querySelectorAll('input[type="text"], input[type="date"]');
        camposVesical.forEach(campo => {
            campo.disabled = !chkSondaVesical.checked;
            campo.readOnly = !chkSondaVesical.checked;

            if (chkSondaVesical.checked) {
                campo.classList.remove('opacity-50', 'cursor-not-allowed', 'bg-slate-100', 'pointer-events-none');
                campo.classList.add('bg-white');
            } else {
                campo.value = '';
                campo.classList.add('opacity-50', 'cursor-not-allowed', 'bg-slate-100');
                campo.classList.remove('bg-white');
            }
        });
    }

    // 2. Filas normales con fechas (Cuidado sonda y Cuidado acceso venoso)
    function sincronizarFilasConFechas() {
        const checkboxes = contenedor.querySelectorAll('input[type="checkbox"]');

        checkboxes.forEach(chk => {
            // Saltar el switch de sonda vesical para no interferir con él
            if (chk === chkSondaVesical) return;

            const fila = chk.closest('div.grid, div.flex, tr, .fila-dispositivo');
            if (!fila) return;

            const inputsTexto = fila.querySelectorAll('input[type="text"], input[type="date"]');
            if (inputsTexto.length > 0) {
                inputsTexto.forEach(input => {
                    input.disabled = !chk.checked;
                    input.readOnly = !chk.checked;

                    if (chk.checked) {
                        input.classList.remove('opacity-50', 'cursor-not-allowed', 'bg-slate-100');
                        input.classList.add('bg-white');
                    } else {
                        input.value = '';
                        input.classList.add('opacity-50', 'cursor-not-allowed', 'bg-slate-100');
                        input.classList.remove('bg-white');
                    }
                });
            }
        });
    }

    // 3. Escuchar cambios en cualquier checkbox del módulo
    contenedor.addEventListener('change', (e) => {
        if (e.target.matches('input[type="checkbox"]')) {
            sincronizarSondaVesical();
            sincronizarFilasConFechas();
        }
        if (typeof actualizarBadgeCuidados === 'function') {
            actualizarBadgeCuidados();
        }
    });

    // Ejecutar al cargar la página
    sincronizarSondaVesical();
    sincronizarFilasConFechas();
});