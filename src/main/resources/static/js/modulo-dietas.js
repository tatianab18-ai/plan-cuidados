/**
 * Habilita o deshabilita todos los campos de una fila de nutrición (NE o TPN)
 * al marcar o desmarcar su checkbox correspondiente.
 */
function toggleFilaNutricion(idCheck, claseCampos) {
    const chk = document.getElementById(idCheck);
    const campos = document.querySelectorAll(`.${claseCampos}`);
    if (!chk) return;

    const activo = chk.checked;

    campos.forEach(campo => {
        campo.disabled = !activo;

        if (!activo) {
            campo.value = '';
            // Si es el <select> de TPN, restaurar su estado gris inicial
            if (campo.tagName === 'SELECT') {
                actualizarEstiloSelectTPN(campo);
            }
        }
    });

    // Enfocar automáticamente el primer campo de la fila al activarla
    if (activo && campos.length > 0) {
        campos[0].focus();
    }
}

/**
 * Cambia el color del texto del <select> de TPN cuando el usuario elige una dieta válida
 */
function actualizarEstiloSelectTPN(selectEl) {
    if (!selectEl) return;

    if (selectEl.value === '') {
        selectEl.classList.remove('text-slate-700', 'font-medium');
        selectEl.classList.add('text-slate-400');
    } else {
        selectEl.classList.remove('text-slate-400');
        selectEl.classList.add('text-slate-700', 'font-medium');
    }
}

/**
 * Habilita o deshabilita el campo de texto de soporte de oxigenoterapia con su switch
 */
function toggleOxigenoterapia() {
    const sw = document.getElementById('switchOxigeno');
    const input = document.getElementById('soporteOxigeno');
    if (!sw || !input) return;

    input.disabled = !sw.checked;
    if (sw.checked) {
        input.focus();
    } else {
        input.value = '';
    }
}

/**
 * Actualiza en tiempo real el texto resumen del encabezado del Acordeón 2
 * Ej: "Dieta blanda | Terapia Física | Signos vitales cada 4h"
 */
function actualizarBadgeDietas() {
    const badge = document.getElementById('badge-dietas');
    if (!badge) return;

    const partes = [];

    // 1. Dieta indicada o soporte nutricional
    const dietaTexto = document.getElementById('dietaIndicada')?.value.trim();
    if (dietaTexto) {
        partes.push(dietaTexto);
    } else {
        if (document.getElementById('chkNE')?.checked) partes.push('Nutrición Enteral');
        if (document.getElementById('chkTPN')?.checked) partes.push('TPN');
    }

    // 2. Terapias seleccionadas
    const terapias = Array.from(document.querySelectorAll('.chk-terapia:checked'))
        .map(chk => chk.value);
    if (terapias.length > 0) {
        partes.push(terapias.join(', '));
    }

    // 3. Frecuencia de signos vitales
    const horasSignos = document.getElementById('frecuenciaSignos')?.value.trim();
    if (horasSignos) {
        partes.push(`Signos vitales cada ${horasSignos}h`);
    }

    if (partes.length === 0) {
        badge.innerHTML = '<span class="text-slate-400">Sin configurar</span>';
    } else {
        badge.innerHTML = partes.join(' <span class="text-slate-300 mx-1">|</span> ');
    }
}