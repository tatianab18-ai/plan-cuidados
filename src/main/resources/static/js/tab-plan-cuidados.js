/**
 * Cambia entre las vistas principales de pestañas (Plan Cuidados, Plan Cuidados 2, Tarjeta Medicamentos)
 * y actualiza el estilo del botón activo.
 *
 * @param {HTMLElement|null} botonActivo - Botón de pestaña clickeado.
 * @param {string} tabId - Sufijo del ID de pestaña (ej. 'tab-plan-1', 'tab-plan-2', 'tab-tarjeta').
 */
function cambiarPestana(botonActivo, tabId) {
    const idLimpio = typeof tabId === 'string' ? tabId.trim() : '';

    // 1. Ocultar todas las vistas
    document.querySelectorAll('.vista-pestana').forEach((sec) => {
        sec.classList.add('hidden');
    });

    // 2. Restablecer estilo inactivo en todos los botones de pestaña
    document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.classList.remove('bg-blue-900/90', 'text-white', 'shadow-xs');
        btn.classList.add('text-slate-700', 'hover:text-blue-900/90', 'bg-transparent');
        btn.setAttribute('aria-selected', 'false');
    });

    // 3. Resolver vista y botón activo
    const vistaActiva = idLimpio ? document.getElementById('vista-' + idLimpio) : null;
    const btnActivo = botonActivo || (idLimpio ? document.getElementById('btn-' + idLimpio) : null);

    if (vistaActiva) {
        vistaActiva.classList.remove('hidden');
        vistaActiva.style.removeProperty('display');
    }

    if (btnActivo) {
        btnActivo.classList.remove('text-slate-700', 'hover:text-blue-900/90', 'bg-transparent');
        btnActivo.classList.add('bg-blue-900/90', 'text-white', 'shadow-xs');
        btnActivo.setAttribute('aria-selected', 'true');
    }

    // 4. Refrescar indicadores dependientes si existen en la vista
    if (typeof window.actualizarBadgeDietas === 'function') {
        window.actualizarBadgeDietas();
    }
    if (typeof window.actualizarBadgeSeguridad === 'function') {
        window.actualizarBadgeSeguridad();
    }
}

function abrirVistaImpresion() {
    const boton = event && event.currentTarget ? event.currentTarget : null;
    const form = (boton && boton.closest('form')) || document.getElementById('form-plan-cuidados');
    const hcInput = document.querySelector('input[name="hc"]');
    const hc = hcInput && hcInput.value.trim() ? encodeURIComponent(hcInput.value.trim()) : '1002962934';
    const urlImprimir = `/plan-cuidados/imprimir?hc=${hc}`;

    if (!form) {
        window.open(urlImprimir, '_blank', 'noopener');
        return;
    }

    const actionAnterior = form.getAttribute('action');
    const methodAnterior = form.getAttribute('method');
    const targetAnterior = form.getAttribute('target');

    form.setAttribute('action', urlImprimir);
    form.setAttribute('method', 'POST');
    form.setAttribute('target', '_blank');
    form.submit();

    if (actionAnterior) form.setAttribute('action', actionAnterior);
    else form.removeAttribute('action');

    if (methodAnterior) form.setAttribute('method', methodAnterior);
    else form.removeAttribute('method');

    if (targetAnterior) form.setAttribute('target', targetAnterior);
    else form.removeAttribute('target');
}

window.cambiarPestana = cambiarPestana;