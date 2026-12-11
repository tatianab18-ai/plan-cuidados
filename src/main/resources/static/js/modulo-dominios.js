/**
 * Abre o cierra el menú desplegable de selección múltiple de Dominios NANDA
 */
function toggleDropdownDominios() {
    const lista = document.getElementById('listaDropdownDominios');
    const icono = document.getElementById('iconoDropdownDominios');
    if (!lista) return;

    const estaOculta = lista.classList.contains('hidden');
    if (estaOculta) {
        lista.classList.remove('hidden');
        if (icono) icono.classList.add('rotate-180');
    } else {
        lista.classList.add('hidden');
        if (icono) icono.classList.remove('rotate-180');
    }
}

/**
 * Dibuja los chips de dominios dentro del selector y oculta el placeholder cuando hay selecciones
 */
function actualizarChipsDominios() {
    const checkboxes = document.querySelectorAll('.chk-dominio:checked');
    const contenedorChips = document.getElementById('chipsDominiosSeleccionados');
    const textoPlaceholder = document.getElementById('textoPlaceholderDominios');
    if (!contenedorChips || !textoPlaceholder) return;

    contenedorChips.innerHTML = '';

    if (checkboxes.length === 0) {
        textoPlaceholder.classList.remove('hidden');
        return;
    }

    textoPlaceholder.classList.add('hidden');

    checkboxes.forEach(chk => {
        const chip = document.createElement('span');
        chip.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold';
        chip.innerHTML = `
            <span>${chk.dataset.label || chk.value}</span>
            <button type="button"
                    onclick="quitarDominioNanda(event, '${chk.value}')"
                    title="Quitar dominio"
                    class="text-blue-400 hover:text-blue-700 font-bold leading-none ml-0.5 cursor-pointer">
                &times;
            </button>
        `;
        contenedorChips.appendChild(chip);
    });
}

/**
 * Desmarca un dominio al hacer clic en la "x" dentro de la caja sin disparar el clic del selector
 */
function quitarDominioNanda(evento, valor) {
    evento.stopPropagation();
    const chk = document.querySelector(`.chk-dominio[value="${valor}"]`);
    if (chk) {
        chk.checked = false;
        actualizarChipsDominios();
    }
}

// Cierra el desplegable automáticamente si el usuario hace clic fuera del contenedor
document.addEventListener('click', (evento) => {
    const wrapper = document.getElementById('wrapperDominiosNanda');
    const lista = document.getElementById('listaDropdownDominios');
    const icono = document.getElementById('iconoDropdownDominios');

    if (wrapper && lista && !wrapper.contains(evento.target)) {
        lista.classList.add('hidden');
        if (icono) icono.classList.remove('rotate-180');
    }
});

/**
 * Habilita o deshabilita el input de alergia o la fecha de caídas según el checkbox
 */
function toggleCampoInline(idCheck, idInput) {
    const check = document.getElementById(idCheck);
    const input = document.getElementById(idInput);
    if (!check || !input) return;

    input.disabled = !check.checked;
    if (check.checked) {
        input.focus();
    } else {
        input.value = '';
    }
}

/**
 * Selecciona o deselecciona los botones de Lesiones de Piel (Bajo, Medio, Alto)
 */
function seleccionarRiesgoPiel(boton) {
    const inputOculto = document.getElementById('nivelRiesgoPiel');
    const botones = document.querySelectorAll('.btn-piel');
    const yaEstabaActivo = boton.classList.contains('ring-2');

    botones.forEach(btn => {
        btn.classList.remove('ring-2', 'ring-offset-1', 'ring-emerald-500', 'ring-amber-500', 'ring-rose-500', 'font-bold');
    });

    if (yaEstabaActivo) {
        if (inputOculto) inputOculto.value = '';
    } else {
        const nivel = boton.dataset.nivel; // "Bajo", "Medio" o "Alto"
        const nivelUpper = (nivel || '').toUpperCase();
        if (inputOculto) inputOculto.value = nivel;

        boton.classList.add('ring-2', 'ring-offset-1', 'font-bold');
        if (nivelUpper === 'BAJO') boton.classList.add('ring-emerald-500');
        if (nivelUpper === 'MEDIO') boton.classList.add('ring-amber-500');
        if (nivelUpper === 'ALTO') boton.classList.add('ring-rose-500');
    }

    actualizarContadorRiesgos();
}

/**
 * Activa o desactiva toda la tabla de Riesgos Individuales / Poblacionales
 */
function toggleRiesgosIP() {
    const sw = document.getElementById('switchRiesgosIP');
    const btnAgregar = document.getElementById('btnAgregarRiesgoIP');
    const contenedor = document.getElementById('contenedorTablaRiesgosIP');
    if (!sw || !btnAgregar || !contenedor) return;

    const activo = sw.checked;

    // 1. Habilitar / bloquear botón "+ Agregar fila"
    btnAgregar.disabled = !activo;

    // 2. Cambiar opacidad y permitir/bloquear interacción con el mouse
    if (activo) {
        contenedor.classList.remove('opacity-40', 'opacity-20', 'opacity-10', 'pointer-events-none', 'select-none');
        contenedor.classList.add('opacity-100');
    } else {
        contenedor.classList.add('opacity-40', 'pointer-events-none', 'select-none');
        contenedor.classList.remove('opacity-100');
    }

    // 3. Habilitar / deshabilitar todos los selects, textareas y botones de eliminar
    const campos = contenedor.querySelectorAll('.campo-riesgo-ip');
    campos.forEach(campo => {
        campo.disabled = !activo;
    });

    actualizarContadorRiesgosIP();
}

/**
 * Cambia el color del texto del <select> cuando el usuario elige una opción válida
 */
function actualizarEstiloSelectRiesgo(selectEl) {
    const flecha = selectEl.parentElement?.querySelector('.flecha-select');

    if (selectEl.value === '') {
        selectEl.classList.remove('text-slate-700');
        selectEl.classList.add('text-slate-400');
        if (flecha) flecha.classList.remove('hidden');
    } else {
        selectEl.classList.remove('text-slate-400');
        selectEl.classList.add('text-slate-700');
        if (flecha) flecha.classList.add('hidden');
    }
}

/**
 * Ajusta automáticamente la altura del textarea según el texto escrito
 */
function autoAjustarTextarea(el) {
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
}

/**
 * Agrega una nueva fila clonando la estructura exacta de la fila base del HTML
 */
function agregarFilaRiesgoIP() {
    const lista = document.getElementById('listaFilasRiesgosIP');
    const sw = document.getElementById('switchRiesgosIP');
    if (!lista) return;

    const filaBase = lista.querySelector('.fila-riesgo-ip');
    if (!filaBase) return;

    const nuevaFila = filaBase.cloneNode(true);
    const activo = sw ? sw.checked : true;

    const select = nuevaFila.querySelector('select');
    if (select) {
        select.value = '';
        select.disabled = !activo;
        actualizarEstiloSelectRiesgo(select);
    }

    nuevaFila.querySelectorAll('textarea').forEach(ta => {
        ta.value = '';
        ta.style.height = 'auto';
        ta.disabled = !activo;
    });

    const btnEliminar = nuevaFila.querySelector('button');
    if (btnEliminar) {
        btnEliminar.disabled = !activo;
    }

    lista.appendChild(nuevaFila);
    select?.focus();
}

/**
 * Elimina una fila (si es la única fila restante, limpia sus campos en lugar de dejar la tabla vacía)
 */
function eliminarFilaRiesgoIP(btn) {
    const lista = document.getElementById('listaFilasRiesgosIP');
    const fila = btn.closest('.fila-riesgo-ip');
    if (!lista || !fila) return;

    const totalFilas = lista.querySelectorAll('.fila-riesgo-ip').length;

    if (totalFilas > 1) {
        fila.remove();
    } else {
        const select = fila.querySelector('select');
        const textareas = fila.querySelectorAll('textarea');
        if (select) {
            select.value = '';
            actualizarEstiloSelectRiesgo(select);
        }
        textareas.forEach(ta => {
            ta.value = '';
            ta.style.height = 'auto';
        });
    }

    actualizarContadorRiesgosIP();
}

/**
 * Actualiza el contador cuando cambian los riesgos individuales/poblacionales
 */
function actualizarContadorRiesgosIP() {
    actualizarContadorRiesgos();
    if (typeof actualizarResumenDominios === 'function') {
        actualizarResumenDominios();
    }
}

/**
 * Actualiza el badge general ("X riesgos activos") en el encabezado del Acordeón 1
 * y agrega/quita una segunda píldora roja independiente cuando "Lesiones de Piel" es Alto.
 */
function actualizarContadorRiesgos() {
    const badgeGeneral = document.getElementById('badge-dominios');
    if (!badgeGeneral) return;

    let badgeAlto = document.getElementById('badge-dominios-alto');
    if (!badgeAlto) {
        badgeAlto = document.createElement('span');
        badgeAlto.id = 'badge-dominios-alto';
        badgeAlto.className = 'hidden px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold transition-colors';
        badgeAlto.textContent = 'Lesiones de piel: Riesgo alto';
        badgeGeneral.parentNode.insertBefore(badgeAlto, badgeGeneral);
    }

    const nivelPiel = document.getElementById('nivelRiesgoPiel');
    const esRiesgoPielAlto = nivelPiel && nivelPiel.value.trim().toUpperCase() === 'ALTO';

    if (esRiesgoPielAlto) {
        badgeAlto.classList.remove('hidden');
    } else {
        badgeAlto.classList.add('hidden');
    }

    let total = 0;

    // Checkboxes de riesgos estándar
    total += document.querySelectorAll('.riesgo-check:checked').length;

    // Lesiones de piel (si tiene algún nivel seleccionado: Bajo, Medio o Alto)
    if (nivelPiel && nivelPiel.value.trim() !== '') total += 1;

    // Filas de Riesgos Individuales / Poblacionales (solo si el switch está activo y tienen un riesgo elegido)
    const swIP = document.getElementById('switchRiesgosIP');
    if (swIP && swIP.checked) {
        const filasIP = document.querySelectorAll('#listaFilasRiesgosIP .fila-riesgo-ip');
        filasIP.forEach(fila => {
            const select = fila.querySelector('select');
            if (select && select.value.trim() !== '') {
                total += 1;
            }
        });
    }

    if (total === 0) {
        badgeGeneral.className = 'hidden';
        badgeGeneral.textContent = '';
    } else {
        badgeGeneral.className = 'px-3 py-1 rounded-full text-blue-700 bg-blue-100 text-[11px] font-semibold';
        badgeGeneral.textContent = total === 1 ? '1 riesgo activo' : `${total} riesgos activos`;
    }
}

// Inicialización al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    // Sincronizar estado inicial de campos inline (Alergia y Caídas)
    const chkAlergia = document.getElementById('chkAlergia');
    const inputAlergia = document.getElementById('inputAlergia');
    if (chkAlergia && inputAlergia) {
        inputAlergia.disabled = !chkAlergia.checked;
    }

    const chkCaidas = document.getElementById('chkCaidas');
    const fechaCaidas = document.getElementById('fechaCaidas');
    if (chkCaidas && fechaCaidas) {
        fechaCaidas.disabled = !chkCaidas.checked;
    }

    const listaIP = document.getElementById('listaFilasRiesgosIP');
    if (listaIP) {
        listaIP.addEventListener('change', (e) => {
            if (e.target.tagName === 'SELECT') {
                actualizarContadorRiesgos();
            }
        });
    }

    actualizarChipsDominios();
    actualizarContadorRiesgos();
});