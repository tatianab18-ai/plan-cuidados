let contadorFilasMed = 0;

/**
 * Crea una nueva tarjeta (manual o vinculada a una fila <tr> de la tabla)
 */
function agregarTarjetaMedicamento(datos = {}, linkedRowId = null) {
    const contenedor = document.getElementById('contenedorTarjetasMedicamentos');
    const template = document.getElementById('templateTarjetaMedicamento');
    if (!contenedor || !template) return null;

    const clon = template.content.cloneNode(true);
    const tarjeta = clon.querySelector('.tarjeta-med-item');

    if (linkedRowId) {
        tarjeta.dataset.linkedRowId = linkedRowId;
    }

    const hoy = new Date().toISOString().split('T')[0];

    tarjeta.querySelector('.campo-tarjeta-nombre').value = datos.nombre || '';
    tarjeta.querySelector('.campo-tarjeta-fecha').value = datos.fecha || hoy;
    tarjeta.querySelector('.campo-tarjeta-mg').value = datos.concentracion || '';
    tarjeta.querySelector('.campo-tarjeta-cada').value = datos.frecuencia || '';
    tarjeta.querySelector('.campo-tarjeta-dosis').value = datos.dosis || '';

    if (datos.via) {
        tarjeta.querySelector('.campo-tarjeta-via').value = datos.via;
    }

    contenedor.appendChild(clon);
    actualizarContadorTarjetas();

    return linkedRowId
        ? contenedor.querySelector(`.tarjeta-med-item[data-linked-row-id="${linkedRowId}"]`)
        : contenedor.lastElementChild;
}

/**
 * Sincroniza en tiempo real una fila <tr> específica de la tabla con su tarjeta
 */
function sincronizarFilaConTarjeta(fila) {
    if (!fila) return;

    // Asigna un ID único a la fila si aún no lo tiene
    if (!fila.dataset.medRowId) {
        contadorFilasMed++;
        fila.dataset.medRowId = `med-row-${contadorFilasMed}`;
    }

    const rowId = fila.dataset.medRowId;
    const contenedor = document.getElementById('contenedorTarjetasMedicamentos');
    if (!contenedor) return;

    const tarjetaExistente = contenedor.querySelector(`.tarjeta-med-item[data-linked-row-id="${rowId}"]`);

    // Verifica si la fila está marcada como suspendida
    const esSuspendido =
        fila.dataset.estado === 'SUSPENDIDO' ||
        fila.textContent.toUpperCase().includes('SUSPENDIDO');

    // Lee los campos de la fila (soporta los name habituales y respaldo por columna)
    const celdas = fila.querySelectorAll('td');
    const fechaRaw = (
        fila.querySelector('[name="medFecha[]"], [name="fechaMedicamento[]"]') ||
        celdas[0]?.querySelector('input')
    )?.value?.trim() || '';

    const nombre = (
        fila.querySelector('[name="medNombre[]"], [name="medicamento[]"], [name="nombreMedicamento[]"]') ||
        celdas[1]?.querySelector('input')
    )?.value?.trim() || '';

    const concentracion = (
        fila.querySelector('[name="medConcentracion[]"]') ||
        celdas[2]?.querySelector('input')
    )?.value?.trim() || '';

    const dosis = (
        fila.querySelector('[name="medDosis[]"]') ||
        celdas[3]?.querySelector('input')
    )?.value?.trim() || '';

    const via = (
        fila.querySelector('[name="medVia[]"]') ||
        celdas[4]?.querySelector('select')
    )?.value || 'V.O';

    const frecuencia = (
        fila.querySelector('[name="medHora[]"]') ||
        celdas[5]?.querySelector('select, input')
    )?.value || '';

    // Si está suspendido o el nombre quedó vacío, elimina su tarjeta vinculada
    if (esSuspendido || nombre === '') {
        if (tarjetaExistente) {
            tarjetaExistente.remove();
            actualizarContadorTarjetas();
        }
        return;
    }

    const datosActualizados = {
        nombre: nombre,
        fecha: convertirFechaAInputDate(fechaRaw),
        concentracion: concentracion,
        dosis: dosis,
        via: via,
        frecuencia: frecuencia
    };

    // Si ya existe la tarjeta, actualiza solo los campos de la tabla sin borrar Notas/Riesgo/Turnos
    if (tarjetaExistente) {
        tarjetaExistente.querySelector('.campo-tarjeta-nombre').value = datosActualizados.nombre;
        tarjetaExistente.querySelector('.campo-tarjeta-fecha').value = datosActualizados.fecha;
        tarjetaExistente.querySelector('.campo-tarjeta-mg').value = datosActualizados.concentracion;
        tarjetaExistente.querySelector('.campo-tarjeta-dosis').value = datosActualizados.dosis;
        tarjetaExistente.querySelector('.campo-tarjeta-via').value = datosActualizados.via;
        tarjetaExistente.querySelector('.campo-tarjeta-cada').value = datosActualizados.frecuencia;
    } else {
        agregarTarjetaMedicamento(datosActualizados, rowId);
    }
}

/**
 * Recorre todas las filas actuales (al cargar la página o al añadir/eliminar filas)
 */
function sincronizarTodasLasFilasMedicamentos() {
    const tbody = obtenerTbodyMedicamentos();
    if (!tbody) return;

    const filas = Array.from(tbody.querySelectorAll('tr'));
    const idsActivos = new Set();

    filas.forEach((fila) => {
        sincronizarFilaConTarjeta(fila);
        if (fila.dataset.medRowId) {
            idsActivos.add(fila.dataset.medRowId);
        }
    });

    // Elimina tarjetas cuyas filas fueron borradas de la tabla
    document.querySelectorAll('#contenedorTarjetasMedicamentos .tarjeta-med-item[data-linked-row-id]').forEach((tarjeta) => {
        if (!idsActivos.has(tarjeta.dataset.linkedRowId)) {
            tarjeta.remove();
        }
    });

    actualizarContadorTarjetas();
}

function obtenerTbodyMedicamentos() {
    return document.querySelector('#tbodyMedicamentos, #tablaMedicamentos tbody');
}

function convertirFechaAInputDate(fecha) {
    if (!fecha) return new Date().toISOString().split('T')[0];
    if (fecha.includes('-')) return fecha;
    const partes = fecha.split('/');
    if (partes.length === 3) {
        return `${partes[2]}-${partes[1].padStart(2, '0')}-${partes[0].padStart(2, '0')}`;
    }
    return new Date().toISOString().split('T')[0];
}

function eliminarTarjetaMedicamento(boton) {
    const tarjeta = boton.closest('.tarjeta-med-item');
    if (tarjeta) {
        tarjeta.remove();
        actualizarContadorTarjetas();
    }
}

function confirmarTarjetaMedicamento(boton) {
    const tarjeta = boton.closest('.tarjeta-med-item');
    if (!tarjeta) return;

    tarjeta.classList.remove('border-slate-200');
    tarjeta.classList.add('border-emerald-400', 'ring-2', 'ring-emerald-100');
    boton.textContent = '✓ Guardado';
    boton.classList.remove('bg-[#1659D1]');
    boton.classList.add('bg-emerald-600');
}

function actualizarContadorTarjetas() {
    const total = document.querySelectorAll('#contenedorTarjetasMedicamentos .tarjeta-med-item').length;
    const badge = document.getElementById('badgeTotalTarjetas');
    const vacio = document.getElementById('estadoVacioTarjetas');

    if (badge) {
        badge.textContent = total === 1 ? '1 tarjeta' : `${total} tarjetas`;
    }
    if (vacio) {
        vacio.classList.toggle('hidden', total > 0);
    }
}

// Escucha en tiempo real cualquier escritura o cambio en la tabla de medicamentos
document.addEventListener('DOMContentLoaded', () => {
    // 1. Sincronización inicial si ya hay medicamentos cargados desde el servidor
    sincronizarTodasLasFilasMedicamentos();

    // 2. Escucha escritura (input) y cambios en <select> / fechas (change)
    const manejarEventoTabla = (e) => {
        const fila = e.target.closest('#tbodyMedicamentos tr, #tablaMedicamentos tbody tr');
        if (fila) {
            sincronizarFilaConTarjeta(fila);
        }
    };

    document.addEventListener('input', manejarEventoTabla);
    document.addEventListener('change', manejarEventoTabla);

    // 3. Observa cuando se agregan filas nuevas, se eliminan o cambia el estado ACTIVO/SUSPENDIDO
    const tbody = obtenerTbodyMedicamentos();
    if (tbody) {
        const observer = new MutationObserver(() => {
            sincronizarTodasLasFilasMedicamentos();
        });
        observer.observe(tbody, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['data-estado']
        });
    }
});