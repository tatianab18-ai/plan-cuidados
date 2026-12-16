/**
 * Abre o cierra un módulo del acordeón, cierra los demás y resalta el encabezado
 * activo con fondo y sombra azul suave.
 */
function toggleAcordeon(idContenido, idFlecha) {
    const contenidoActual = idContenido ? document.getElementById(idContenido) : null;
    if (!contenidoActual) return;

    const flechaActual = idFlecha ? document.getElementById(idFlecha) : null;
    const botonActual = contenidoActual.previousElementSibling;
    const estabaCerrado = contenidoActual.classList.contains('hidden');

    const clasesActivas = ['shadow-sm', 'bg-blue-100/80'];

    // 1. Cerrar todos los paneles del acordeón
    document.querySelectorAll('.acordeon-contenido').forEach(panel => {
        panel.classList.add('hidden');
    });

    // 2. Restablecer la rotación de todas las flechas
    document.querySelectorAll('.acordeon-flecha').forEach(icono => {
        icono.classList.remove('rotate-180');
    });

    // 3. Restablecer estilos de todos los encabezados del acordeón
    document.querySelectorAll('.acordeon-item > button').forEach(btn => {
        btn.classList.remove(...clasesActivas);
        btn.classList.add('border-slate-200/90');
    });

    // 4. Abrir el panel seleccionado si estaba cerrado
    if (estabaCerrado) {
        contenidoActual.classList.remove('hidden');
        if (flechaActual) {
            flechaActual.classList.add('rotate-180');
        }
        if (botonActual) {
            botonActual.classList.remove('border-slate-200/90');
            botonActual.classList.add(...clasesActivas);
        }
    }
}

/**
 * Activa el botón "Extremidad afectada elevada" y despliega los chips (MSD, MSI, MID, MII).
 */
function activarExtremidad(botonPrincipal) {
    if (!botonPrincipal) return;

    const contenedorChips = document.getElementById('chips-ext');
    const estaActivo = botonPrincipal.classList.toggle('activo');

    if (contenedorChips) {
        if (estaActivo) {
            contenedorChips.classList.remove('hidden');
            contenedorChips.classList.add('flex');
        } else {
            contenedorChips.classList.add('hidden');
            contenedorChips.classList.remove('flex');
            contenedorChips.querySelectorAll('.chip-ext').forEach(chip => {
                chip.classList.remove('activo', 'bg-blue-600', 'text-white', 'border-blue-600');
            });
        }
    }

    actualizarBadgeSeguridad();
}

/**
 * Alterna la selección de cada extremidad (MSD, MSI, MID, MII).
 */
function toggleChipExtremidad(chip) {
    if (!chip) return;

    chip.classList.toggle('activo');
    chip.classList.toggle('bg-blue-600');
    chip.classList.toggle('text-white');
    chip.classList.toggle('border-blue-600');

    actualizarBadgeSeguridad();
}

/**
 * Actualiza en tiempo real el badge del Acordeón 3 (Seguridad, movilización y aislamiento).
 */
function actualizarBadgeSeguridad() {
    const badge = document.getElementById('badge-seguridad');
    if (!badge) return;

    const btnExtremidad = document.getElementById('btn-ext-elevada');
    const partes = [];

    if (btnExtremidad && btnExtremidad.classList.contains('activo')) {
        const elegidas = Array.from(document.querySelectorAll('#chips-ext .chip-ext.activo'))
            .map(c => c.textContent.trim())
            .filter(Boolean);

        partes.push(
            elegidas.length > 0
                ? `Extremidad elevada (${elegidas.join(', ')})`
                : 'Extremidad elevada'
        );
    }

    badge.textContent = partes.length > 0 ? partes.join(' | ') : 'Sin alertas activas';
}

document.addEventListener('DOMContentLoaded', () => {
    const selectFecha = document.getElementById('planDia');
    const inputHc = document.getElementById('historiaClinica');

    if (selectFecha) {
        selectFecha.addEventListener('change', () => {
            const hc = inputHc && inputHc.value.trim() ? inputHc.value.trim() : '1002962934';
            const fecha = selectFecha.value;
            const url = new URL('/plan-cuidados', window.location.origin);
            url.searchParams.set('hc', hc);
            if (fecha) {
                url.searchParams.set('fechaPlan', fecha);
            }
            window.location.href = url.toString();
        });
    }

    actualizarBadgeSeguridad();
});

window.toggleAcordeon = toggleAcordeon;
window.activarExtremidad = activarExtremidad;
window.toggleChipExtremidad = toggleChipExtremidad;
window.actualizarBadgeSeguridad = actualizarBadgeSeguridad;