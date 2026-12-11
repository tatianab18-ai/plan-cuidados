/**
 * Módulo: Plan Cuidados 2 (Medicamentos, Interconsultas y Laboratorios/RX/Procedimientos)
 * Gestiona filas dinámicas clonadas desde <template>, cebra alternada, estado Activo/Suspendido y eliminación.
 */

function obtenerFechaIsoHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

// Recalcula el color alternado (1ra fila blanca, 2da azul tenue, 3ra blanca...)
function aplicarCebraTabla(tbodyId) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;

    const filas = tbody.querySelectorAll('tr');
    filas.forEach((tr, index) => {
        const esSuspendido = tr.dataset.estado === 'SUSPENDIDO';

        tr.classList.remove('bg-white', 'bg-blue-50/45', 'bg-red-50/40');

        if (esSuspendido) {
            tr.classList.add('bg-red-50/40');
        } else if (index % 2 === 0) {
            tr.classList.add('bg-white');
        } else {
            tr.classList.add('bg-blue-50/45');
        }
    });
}

// =========================================================================
// 1. CLONACIÓN GENÉRICA DE FILAS DESDE <template>
// =========================================================================
function agregarFilaDesdeTemplate(templateId, tbodyId, fechaInputName, focusSelector) {
    const tbody = document.getElementById(tbodyId);
    const template = document.getElementById(templateId);
    if (!tbody || !template) return;

    const clon = template.content.cloneNode(true);
    const tr = clon.querySelector('tr');
    if (!tr) return;

    const inputFecha = tr.querySelector(`input[name="${fechaInputName}"]`);
    if (inputFecha) {
        inputFecha.value = obtenerFechaIsoHoy();
    }

    tbody.appendChild(tr);
    aplicarCebraTabla(tbodyId);

    const campoFocus = tr.querySelector(focusSelector);
    if (campoFocus) campoFocus.focus();
}

function agregarFilaMedicamento() {
    agregarFilaDesdeTemplate(
        'templateFilaMedicamento',
        'tablaMedicamentosBody',
        'medFecha[]',
        'input[name="medNombre[]"]'
    );
}

function agregarFilaInterconsulta() {
    agregarFilaDesdeTemplate(
        'templateFilaInterconsulta',
        'tablaInterconsultasBody',
        'interFecha[]',
        'input[name="interEspecialidad[]"]'
    );
}

function agregarFilaExamen() {
    agregarFilaDesdeTemplate(
        'templateFilaExamen',
        'tablaExamenesBody',
        'examenFecha[]',
        'textarea[name="examenDescripcion[]"]'
    );
}

// =========================================================================
// 2. ESTADO ACTIVO / SUSPENDIDO (MEDICAMENTOS)
// =========================================================================
function alternarEstadoMedicamento(btn) {
    const tr = btn.closest('tr');
    const hiddenInput = btn.parentElement.querySelector('input[type="hidden"]');
    const estaActivo = btn.textContent.trim() === 'ACTIVO';

    if (estaActivo) {
        btn.textContent = 'SUSPENDIDO';
        btn.classList.remove('bg-emerald-200/80', 'text-emerald-800');
        btn.classList.add('bg-red-100', 'text-red-600');
        if (hiddenInput) hiddenInput.value = 'SUSPENDIDO';
        if (tr) tr.dataset.estado = 'SUSPENDIDO';
    } else {
        btn.textContent = 'ACTIVO';
        btn.classList.remove('bg-red-100', 'text-red-600');
        btn.classList.add('bg-emerald-200/80', 'text-emerald-800');
        if (hiddenInput) hiddenInput.value = 'ACTIVO';
        if (tr) tr.dataset.estado = 'ACTIVO';
    }

    aplicarCebraTabla('tablaMedicamentosBody');
}

// =========================================================================
// 3. ELIMINAR FILA Y REORDENAR COLORES ALTERNADOS
// =========================================================================
function eliminarFilaTabla(btn, tbodyId) {
    const tr = btn.closest('tr');
    if (tr) {
        tr.remove();
        aplicarCebraTabla(tbodyId);
    }
}

// Inicializar cebra al cargar la página por si ya vienen datos desde Thymeleaf
document.addEventListener('DOMContentLoaded', () => {
    aplicarCebraTabla('tablaMedicamentosBody');
    aplicarCebraTabla('tablaInterconsultasBody');
    aplicarCebraTabla('tablaExamenesBody');
});