/**
 * Habilita el selector MSD/MSI/MID/MII solo cuando se activa "Extremidad afectada elevada"
 */
function toggleSelectorExtremidad() {
    const chk = document.getElementById('chkExtremidadElevada');
    const select = document.getElementById('selectExtremidad');
    if (!chk || !select) return;

    select.disabled = !chk.checked;
    actualizarBadgeSeguridad();
}

/**
 * Habilita los campos "Cuidados con goteo de" y "Reponer" al marcar "Control de LA y LE"
 */
function toggleControlLaLe() {
    const chk = document.getElementById('chkControlLaLe');
    const goteo = document.getElementById('cuidadosGoteo');
    const reponer = document.getElementById('reponerCon');
    if (!chk || !goteo || !reponer) return;

    goteo.disabled = !chk.checked;
    reponer.disabled = !chk.checked;

    if (chk.checked) {
        goteo.focus();
    } else {
        goteo.value = '';
        reponer.value = '';
    }
    actualizarBadgeSeguridad();
}

/**
 * Habilita Fecha Inicio y Fecha Terminación de cada fila de aislamiento marcada
 */
function toggleFilaAislamiento(idCheck, idInicio, idFin) {
    const chk = document.getElementById(idCheck);
    const ini = document.getElementById(idInicio);
    const fin = document.getElementById(idFin);
    if (!chk || !ini || !fin) return;

    ini.disabled = !chk.checked;
    fin.disabled = !chk.checked;

    if (!chk.checked) {
        ini.value = '';
        fin.value = '';
    }
    actualizarBadgeSeguridad();
}

/**
 * Activa/desactiva el bloque de Curación (Enfermería / Comité) mediante su switch
 */
function toggleSeccionCuracion() {
    const sw = document.getElementById('switchCuracion');
    const contenedor = document.getElementById('contenedorCuracion');
    if (!sw || !contenedor) return;

    if (sw.checked) {
        contenedor.classList.remove('opacity-60', 'pointer-events-none');
    } else {
        contenedor.classList.add('opacity-60', 'pointer-events-none');
        // Limpiar checkboxes e inputs internos al apagar el switch de Curación
        contenedor.querySelectorAll('input[type="checkbox"]').forEach(c => c.checked = false);
        contenedor.querySelectorAll('input[type="text"], input[type="date"]').forEach(i => {
            i.value = '';
            i.disabled = true;
        });
    }
    actualizarBadgeSeguridad();
}

/**
 * Habilita el input de Enfermería o Fecha de Comité al marcar su checkbox
 */
function toggleInputCuracion(idCheck, idInput) {
    const chk = document.getElementById(idCheck);
    const input = document.getElementById(idInput);
    if (!chk || !input) return;

    input.disabled = !chk.checked;
    if (chk.checked) {
        input.focus();
    } else {
        input.value = '';
    }
    actualizarBadgeSeguridad();
}

/**
 * Actualiza el encabezado del Acordeón 3:
 * - Píldora roja si escriben "potasio" en #reponerCon ("Reponer: Potasio")
 * - Píldora ámbar si hay aislamientos activos
 */
function actualizarBadgeSeguridad() {
    const badge = document.getElementById('badge-seguridad');
    const contenedor = document.getElementById('contenido-seguridad');
    if (!badge) return;

    // 1. Píldora independiente para Aislamiento (color ámbar)
    let badgeAislamiento = document.getElementById('badge-seguridad-aislamiento');
    if (!badgeAislamiento) {
        badgeAislamiento = document.createElement('span');
        badgeAislamiento.id = 'badge-seguridad-aislamiento';
        badgeAislamiento.className = 'hidden';
        badge.parentNode.insertBefore(badgeAislamiento, badge);
    }

    const aislamientos = Array.from(document.querySelectorAll('.chk-aislamiento:checked'))
        .map(chk => chk.value);

    if (aislamientos.length > 0) {
        badgeAislamiento.textContent = aislamientos.length === 1
            ? `Aislamiento por ${aislamientos[0]} activo`
            : `Aislamiento (${aislamientos.join(', ')}) activo`;
        badgeAislamiento.className = 'px-3 py-1 rounded-full bg-amber-100/80 text-amber-800 text-[11px] font-semibold transition-colors';
    } else {
        badgeAislamiento.className = 'hidden';
        badgeAislamiento.textContent = '';
    }

    // 2. Píldora independiente para Reponer: Potasio (color rojo)
    let badgePotasio = document.getElementById('badge-seguridad-potasio');
    if (!badgePotasio) {
        badgePotasio = document.createElement('span');
        badgePotasio.id = 'badge-seguridad-potasio';
        badgePotasio.className = 'hidden';
        badge.parentNode.insertBefore(badgePotasio, badge);
    }

    const chkControlLaLe = document.getElementById('chkControlLaLe');
    const inputReponer = document.getElementById('reponerCon');
    const tienePotasio = (!chkControlLaLe || chkControlLaLe.checked) &&
        inputReponer &&
        inputReponer.value.toLowerCase().includes('potasio');

    if (tienePotasio) {
        badgePotasio.textContent = 'Reponer: Potasio';
        badgePotasio.className = 'px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold transition-colors';
    } else {
        badgePotasio.className = 'hidden';
        badgePotasio.textContent = '';
    }

    // 3. Resumen general de ítems activos en #badge-seguridad (oculto si está vacío)
    // (Conserva aquí tu lógica actual de conteo/resumen y asegúrate de ocultarlo si no hay texto)
    if (!badge.textContent || badge.textContent.trim() === '') {
        badge.className = 'hidden';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const inputReponer = document.getElementById('reponerCon');
    const chkControlLaLe = document.getElementById('chkControlLaLe');

    // Escucha cada letra que escribes o borras en tiempo real
    if (inputReponer) {
        inputReponer.addEventListener('input', actualizarBadgeSeguridad);
    }

    // Escucha si marcan o desmarcan el checkbox de Control LA/LE
    if (chkControlLaLe) {
        chkControlLaLe.addEventListener('change', actualizarBadgeSeguridad);
    }

    // Ejecuta una vez al cargar por si el campo ya viene con texto desde BD
    actualizarBadgeSeguridad();
});