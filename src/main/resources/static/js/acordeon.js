document.addEventListener('DOMContentLoaded', () => {
    // 1. Recargar el plan cuando cambien la fecha en el selector "Plan del día"
    const selectFecha = document.getElementById('planDia');
    const inputHc = document.getElementById('historiaClinica');

    if (selectFecha) {
        selectFecha.addEventListener('change', () => {
            const hc = inputHc ? inputHc.value.trim() : '1002962934';
            const fecha = selectFecha.value;
            window.location.href = `/plan-cuidados?hc=${encodeURIComponent(hc)}&fechaPlan=${encodeURIComponent(fecha)}`;
        });
    }
});

/**
 * Abre o cierra un módulo del acordeón, cierra los demás y resalta el encabezado
 * activo con un borde y sombra azul suave.
 */
function toggleAcordeon(idContenido, idFlecha) {
    const contenidoActual = document.getElementById(idContenido);
    const flechaActual = idFlecha ? document.getElementById(idFlecha) : null;
    // El botón es el hermano anterior directo del div de contenido
    const botonActual = contenidoActual ? contenidoActual.previousElementSibling : null;

    if (!contenidoActual) return;

    const estabaCerrado = contenidoActual.classList.contains('hidden');

    // Clases de Tailwind para el estado activo (borde y halo/sombra azul)
    const clasesActivas = ['shadow-sm', 'bg-blue-100/80'];

    // 1. Cerrar todos los contenidos
    document.querySelectorAll('.acordeon-contenido').forEach(panel => {
        panel.classList.add('hidden');
    });

    // 2. Restablecer la rotación de todas las flechas
    document.querySelectorAll('.acordeon-flecha').forEach(icono => {
        icono.classList.remove('rotate-180');
    });

    // 3. Quitar el borde/sombra azul de todos los botones del acordeón y devolver el borde gris normal
    document.querySelectorAll('.acordeon-item > button').forEach(btn => {
        btn.classList.remove(...clasesActivas);
        btn.classList.add('border-slate-200/90');
    });

    // 4. Si el panel estaba cerrado, abrirlo y aplicar el borde + sombra azul a su botón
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
 * Activa el botón "Extremidad afectada elevada" y despliega los mini-chips (MSD, MSI, MID, MII)
 */
function activarExtremidad(botonPrincipal) {
    const contenedorChips = document.getElementById('chips-ext');
    if (!contenedorChips) return;

    const estaActivo = botonPrincipal.classList.toggle('activo');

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
    actualizarBadgeSeguridad();
}

/**
 * Alterna la selección de cada extremidad (MSD, MSI, MID, MII)
 */
function toggleChipExtremidad(chip) {
    chip.classList.toggle('activo');
    chip.classList.toggle('bg-blue-600');
    chip.classList.toggle('text-white');
    chip.classList.toggle('border-blue-600');
    actualizarBadgeSeguridad();
}

/**
 * Actualiza en tiempo real el badge del Acordeón 3 (Seguridad, movilización y aislamiento)
 */
function actualizarBadgeSeguridad() {
    const badge = document.getElementById('badge-seguridad');
    const btnExtremidad = document.getElementById('btn-ext-elevada');
    if (!badge) return;

    const partes = [];

    if (btnExtremidad && btnExtremidad.classList.contains('activo')) {
        const elegidas = Array.from(document.querySelectorAll('#chips-ext .chip-ext.activo'))
            .map(c => c.textContent.trim());
        partes.push(elegidas.length > 0 ? `Extremidad elevada (${elegidas.join(', ')})` : 'Extremidad elevada');
    }

    badge.textContent = partes.length > 0 ? partes.join(' | ') : 'Sin alertas activas';
}