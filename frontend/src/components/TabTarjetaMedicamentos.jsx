import { useEffect, useMemo, useRef, useState } from 'react';

const OPCIONES_RIESGO = [
    { value: 'ALTO', label: 'Rojo' },
    { value: 'VIOLETA', label: 'Violeta' },
    { value: 'MODERADO', label: 'Amarillo' },
    { value: 'BAJO', label: 'Verde' },
];

const TURNOS = [
    { key: 'horaM', label: 'M', name: 'tarjetaHoraM[]' },
    { key: 'horaT', label: 'T', name: 'tarjetaHoraT[]' },
    { key: 'horaN', label: 'N', name: 'tarjetaHoraN[]' },
];

function obtenerFechaIsoHoy() {
    return new Date().toISOString().split('T')[0];
}

function convertirFechaAInputDate(fecha) {
    if (!fecha) return obtenerFechaIsoHoy();
    if (fecha.includes('-')) return fecha;
    const partes = fecha.split('/');
    if (partes.length === 3) {
        return `${partes[2]}-${partes[1].padStart(2, '0')}-${partes[0].padStart(2, '0')}`;
    }
    return obtenerFechaIsoHoy();
}

function crearMetaTarjetaVacia() {
    return {
        riesgo: 'MODERADO',
        notas: '',
        enfResponsable: '',
        horaM: '',
        horaT: '',
        horaN: '',
        guardada: false,
    };
}

export default function TabTarjetaMedicamentos({
                                                   paciente,
                                                   fechaSeleccionada,
                                                   medicamentos = [],
                                                   onChangeMedicamentos,
                                                   interconsultas = [],
                                                   examenes = [],
                                                   tarjetasIniciales = {},
                                                   onCambioContador,
                                                   onGuardarTarjeta,
                                                   onAbrirImpresion,
                                               }) {
    const clavePacienteFecha = `${paciente?.historiaClinica ?? ''}-${fechaSeleccionada ?? ''}`;
    const tarjetasInitRef = useRef(tarjetasIniciales);
    tarjetasInitRef.current = tarjetasIniciales;

    const [metaPorFila, setMetaPorFila] = useState(() => ({ ...(tarjetasIniciales ?? {}) }));
    const [ocultasPorFila, setOcultasPorFila] = useState(() => new Set());

    // Reinicia metadatos y ocultas SOLO al cambiar de historia clínica o fecha
    const clavePreviaRef = useRef(clavePacienteFecha);
    useEffect(() => {
        if (clavePreviaRef.current === clavePacienteFecha) return;
        clavePreviaRef.current = clavePacienteFecha;

        setMetaPorFila({ ...(tarjetasInitRef.current ?? {}) });
        setOcultasPorFila(new Set());
    }, [clavePacienteFecha]);

    // Equivalente reactivo a sincronizarFilaConTarjeta + filtro ACTIVO / nombre no vacío
    const medicamentosActivos = useMemo(() => {
        return (Array.isArray(medicamentos) ? medicamentos : []).filter((med, index) => {
            const rowId = med.id ?? `med-row-${index}`;
            const esSuspendido = med.estado === 'SUSPENDIDO';
            const nombre = (med.nombre ?? '').trim();
            return !esSuspendido && nombre !== '' && !ocultasPorFila.has(rowId);
        });
    }, [medicamentos, ocultasPorFila]);

    // Limpia metadatos/ocultas de filas que ya no están activas o fueron eliminadas
    useEffect(() => {
        const idsActivos = new Set(
            (Array.isArray(medicamentos) ? medicamentos : [])
                .filter((med, index) => {
                    const rowId = med.id ?? `med-row-${index}`;
                    return med.estado !== 'SUSPENDIDO' && (med.nombre ?? '').trim() !== '';
                })
                .map((med, index) => med.id ?? `med-row-${index}`)
        );

        setMetaPorFila((prev) => {
            let cambio = false;
            const siguiente = {};
            for (const [id, meta] of Object.entries(prev)) {
                if (idsActivos.has(id)) {
                    siguiente[id] = meta;
                } else {
                    cambio = true;
                }
            }
            return cambio ? siguiente : prev;
        });

        setOcultasPorFila((prev) => {
            let cambio = false;
            const siguiente = new Set();
            for (const id of prev) {
                if (idsActivos.has(id)) {
                    siguiente.add(id);
                } else {
                    cambio = true;
                }
            }
            return cambio ? siguiente : prev;
        });
    }, [medicamentos]);

    // Equivalente reactivo a actualizarContadorTarjetas()
    useEffect(() => {
        const total = medicamentosActivos.length;
        onCambioContador?.({
            total,
            texto: total === 1 ? '1 tarjeta' : `${total} tarjetas`,
        });
    }, [medicamentosActivos.length, onCambioContador]);

    function actualizarMeta(rowId, campo, valor) {
        setMetaPorFila((prev) => ({
            ...prev,
            [rowId]: {
                ...(prev[rowId] ?? crearMetaTarjetaVacia()),
                [campo]: valor,
                guardada: false,
            },
        }));
    }

    function actualizarCampoFila(rowId, campo, valor) {
        if (!onChangeMedicamentos) return;
        onChangeMedicamentos((prev) =>
            (Array.isArray(prev) ? prev : []).map((med, index) => {
                const idActual = med.id ?? `med-row-${index}`;
                return idActual === rowId ? { ...med, [campo]: valor } : med;
            })
        );
        setMetaPorFila((prev) => ({
            ...prev,
            [rowId]: {
                ...(prev[rowId] ?? crearMetaTarjetaVacia()),
                guardada: false,
            },
        }));
    }

    // Equivalente a eliminarTarjetaMedicamento (Cancelar)
    function cancelarTarjeta(rowId) {
        setOcultasPorFila((prev) => {
            const siguiente = new Set(prev);
            siguiente.add(rowId);
            return siguiente;
        });
    }

    // Equivalente a confirmarTarjetaMedicamento (Guardar)
    function guardarTarjeta(rowId, payload) {
        setMetaPorFila((prev) => ({
            ...prev,
            [rowId]: {
                ...(prev[rowId] ?? crearMetaTarjetaVacia()),
                guardada: true,
            },
        }));
        onGuardarTarjeta?.(rowId, {
            ...payload,
            historiaClinica: paciente?.historiaClinica ?? '',
            fechaPlan: fechaSeleccionada,
            guardada: true,
        });
    }

    function handleImprimir() {
        const listaInterconsultas =
            Array.isArray(interconsultas) && interconsultas.length > 0
                ? interconsultas
                : Array.isArray(paciente?.interconsultas)
                    ? paciente.interconsultas
                    : [];

        const listaExamenes =
            Array.isArray(examenes) && examenes.length > 0
                ? examenes
                : Array.isArray(paciente?.examenes)
                    ? paciente.examenes
                    : [];

        const tarjetasPayload = medicamentosActivos.map((med, index) => {
            const rowId = med.id ?? `med-row-${index}`;
            const meta = metaPorFila[rowId] ?? crearMetaTarjetaVacia();
            return {
                rowId,
                nombre: (med.nombre ?? '').trim(),
                fecha: convertirFechaAInputDate(med.fecha ?? med.fechaIso),
                concentracion: med.concentracion ?? '',
                frecuencia: med.hora ?? '',
                dosis: med.dosis ?? '',
                via: med.via ?? 'V.O',
                ...meta,
            };
        });

        if (onAbrirImpresion) {
            onAbrirImpresion(new FormData(), {
                paciente,
                fechaPlan: fechaSeleccionada,
                medicamentos: medicamentosActivos,
                interconsultas: listaInterconsultas,
                examenes: listaExamenes,
                tarjetas: tarjetasPayload,
            });
            return;
        }
        window.print();
    }

    return (
        <div className="space-y-4">
            {/* Contenedor en cuadrícula de hasta 3 columnas */}
            {medicamentosActivos.length > 0 ? (
                <div
                    id="contenedorTarjetasMedicamentos"
                    className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mx-2"
                >
                    {medicamentosActivos.map((med, index) => {
                        const rowId = med.id ?? `med-row-${index}`;
                        const fechaInput = convertirFechaAInputDate(med.fecha ?? med.fechaIso);
                        const meta = metaPorFila[rowId] ?? crearMetaTarjetaVacia();
                        const guardada = Boolean(meta.guardada);

                        const payload = {
                            nombre: (med.nombre ?? '').trim(),
                            fecha: fechaInput,
                            concentracion: med.concentracion ?? '',
                            frecuencia: med.hora ?? '',
                            dosis: med.dosis ?? '',
                            via: med.via ?? 'V.O',
                            riesgo: meta.riesgo,
                            notas: meta.notas,
                            enfResponsable: meta.enfResponsable,
                            horaM: meta.horaM,
                            horaT: meta.horaT,
                            horaN: meta.horaN,
                        };

                        return (
                            <div
                                key={rowId}
                                data-linked-row-id={rowId}
                                className={`tarjeta-med-item bg-white rounded-xl shadow-xs overflow-hidden flex flex-col min-w-0 transition ${
                                    guardada
                                        ? 'border-emerald-400 ring-2 ring-emerald-100 border'
                                        : 'border border-slate-100'
                                }`}
                            >
                                {/* Cabecera: NOMBRE + FECHA */}
                                <div className="bg-[#DFE6F7] px-3 py-1.5 flex items-center justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <label className="block text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                                            Nombre
                                        </label>
                                        <input
                                            type="text"
                                            name="tarjetaNombre[]"
                                            value={payload.nombre}
                                            onChange={(e) => actualizarCampoFila(rowId, 'nombre', e.target.value)}
                                            placeholder="NOMBRE MEDICAMENTO"
                                            className="campo-tarjeta-nombre w-full bg-transparent text-sm font-extrabold uppercase text-slate-800 placeholder-slate-400 border-b border-transparent focus:border-slate-500 focus:outline-none truncate"
                                        />
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="text-[10px] font-bold uppercase text-slate-500">Fecha</span>
                                        <input
                                            type="date"
                                            name="tarjetaFecha[]"
                                            value={payload.fecha}
                                            onChange={(e) => actualizarCampoFila(rowId, 'fecha', e.target.value)}
                                            className="campo-tarjeta-fecha w-[112px] px-1.5 py-1 text-[11px] font-bold text-slate-800 bg-white rounded-md border-0 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Cuerpo de la Tarjeta */}
                                <div className="p-3.5 grid grid-cols-12 gap-2 items-start flex-1">
                                    {/* Columna Izquierda: RIESGO + NOTAS */}
                                    <div className="col-span-4 flex flex-col gap-2 min-w-0">
                                        <div>
                                            <label className="block text-[10px] font-extrabold uppercase text-slate-700 mb-1">
                                                Riesgo
                                            </label>

                                            <div className="relative w-full">
                                                <select
                                                    name="tarjetaRiesgo[]"
                                                    value={meta.riesgo}
                                                    onChange={(e) => actualizarMeta(rowId, 'riesgo', e.target.value)}
                                                    className="appearance-none w-full pl-2 pr-6 py-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none cursor-pointer"
                                                >
                                                    {OPCIONES_RIESGO.map((op) => (
                                                        <option key={op.value} value={op.value}>
                                                            {op.label}
                                                        </option>
                                                    ))}
                                                </select>

                                                <svg
                                                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth="2.2"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                        </div>

                                        <div className="flex-1">
                                            <label className="block text-[10px] font-extrabold uppercase text-slate-700 mb-1">
                                                Notas
                                            </label>
                                            <textarea
                                                name="tarjetaNotas[]"
                                                rows={3}
                                                value={meta.notas}
                                                onChange={(e) => actualizarMeta(rowId, 'notas', e.target.value)}
                                                placeholder="Ej: D/100 SSN..."
                                                className="w-full px-2 py-1 text-[11px] text-slate-700 bg-white border border-slate-300 rounded-lg resize-none focus:border-blue-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Bloques Central y Derecho + Enf. Responsable debajo */}
                                    <div className="col-span-8 flex flex-col gap-2 min-w-0">
                                        <div className="grid grid-cols-12 gap-1.5 items-start">
                                            {/* Columna Central: MG/GR, CADA, DOSIS, VIA */}
                                            <div className="col-span-7 grid grid-cols-2 gap-1.5">
                                                <div className="border border-slate-300 rounded-lg px-1.5 py-1 text-center bg-slate-50/40 min-w-0">
                                                    <label className="block text-[9px] font-bold uppercase text-slate-500">
                                                        MG/GR
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="tarjetaConcentracion[]"
                                                        value={payload.concentracion}
                                                        onChange={(e) =>
                                                            actualizarCampoFila(rowId, 'concentracion', e.target.value)
                                                        }
                                                        placeholder="5mg"
                                                        className="campo-tarjeta-mg w-full text-center uppercase text-xs font-extrabold text-slate-800 bg-transparent focus:outline-none"
                                                    />
                                                </div>

                                                <div className="border border-slate-300 rounded-lg px-1.5 py-1 text-center bg-slate-50/40 min-w-0">
                                                    <label className="block text-[9px] font-bold uppercase text-slate-500">
                                                        Cada
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="tarjetaFrecuencia[]"
                                                        value={payload.frecuencia}
                                                        onChange={(e) => actualizarCampoFila(rowId, 'hora', e.target.value)}
                                                        placeholder="8H"
                                                        className="campo-tarjeta-cada w-full text-center uppercase text-xs font-extrabold text-slate-800 bg-transparent focus:outline-none"
                                                    />
                                                </div>

                                                <div className="border border-slate-300 rounded-lg px-1.5 py-1 text-center bg-slate-50/40 min-w-0">
                                                    <label className="block text-[9px] font-bold uppercase text-slate-500">
                                                        Dosis
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="tarjetaDosis[]"
                                                        value={payload.dosis}
                                                        onChange={(e) => actualizarCampoFila(rowId, 'dosis', e.target.value)}
                                                        placeholder="1"
                                                        className="campo-tarjeta-dosis w-full text-center uppercase text-xs font-extrabold text-slate-800 bg-transparent focus:outline-none"
                                                    />
                                                </div>

                                                <div className="border border-slate-300 rounded-lg px-1.5 py-1 text-center bg-slate-50/40 min-w-0">
                                                    <label className="block text-[9px] font-bold uppercase text-slate-500">
                                                        Vía
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="tarjetaVia[]"
                                                        value={payload.via}
                                                        onChange={(e) => actualizarCampoFila(rowId, 'via', e.target.value)}
                                                        className="campo-tarjeta-via w-full text-center text-xs font-extrabold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </div>

                                            {/* Columna Derecha: TURNO / HORA */}
                                            <div className="col-span-5 min-w-0">
                                                <div className="grid grid-cols-12 text-[9px] font-extrabold uppercase text-slate-700 mb-1 text-center">
                                                    <span className="col-span-4">Turno</span>
                                                    <span className="col-span-8">Hora</span>
                                                </div>

                                                <div className="space-y-1">
                                                    {TURNOS.map((turno) => (
                                                        <div
                                                            key={turno.key}
                                                            className="grid grid-cols-12 border border-slate-300 rounded-md overflow-hidden bg-white"
                                                        >
                                                            <span className="col-span-4 py-1 text-center text-[11px] font-bold text-slate-700 bg-slate-50 border-r border-slate-300">
                                                                {turno.label}
                                                            </span>
                                                            <input
                                                                type="text"
                                                                name={turno.name}
                                                                value={meta[turno.key]}
                                                                onChange={(e) => actualizarMeta(rowId, turno.key, e.target.value)}
                                                                placeholder=""
                                                                className="col-span-8 px-1 py-1 text-[11px] text-center font-semibold text-slate-800 focus:bg-blue-50/40 focus:outline-none min-w-0"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Enf. Responsable debajo de Dosis/Vía y Turno/Hora */}
                                        <div className="flex items-center gap-1.5 pt-0.5 min-w-0">
                                            <label
                                                htmlFor={`enf-responsable-${rowId}`}
                                                className="shrink-0 whitespace-nowrap text-[9.5px] font-extrabold uppercase text-slate-700"
                                            >
                                                Enf. Resp.:
                                            </label>
                                            <input
                                                id={`enf-responsable-${rowId}`}
                                                type="text"
                                                name="tarjetaEnfResponsable[]"
                                                value={meta.enfResponsable}
                                                onChange={(e) => actualizarMeta(rowId, 'enfResponsable', e.target.value)}
                                                placeholder="Nombre..."
                                                className="flex-1 min-w-0 px-2 py-1 text-[11px] text-slate-700 bg-white border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>


                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Estado vacío */
                <div
                    id="estadoVacioTarjetas"
                    className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center"
                >
                    <p className="text-xs font-semibold text-slate-600 mb-1">
                        No hay tarjetas de medicamentos generadas todavía
                    </p>
                    <p className="text-[11px] text-slate-400">
                        Al escribir un medicamento activo en la tabla de{' '}
                        <strong>Plan Cuidados 2</strong>, su tarjeta aparecerá aquí automáticamente.
                    </p>
                </div>
            )}

            {/* Botón Imprimir */}
            <div className="flex justify-center pt-2">
                <div className="no-print flex justify-center gap-3 mt-6 mb-2">
                    <button
                        type="button"
                        onClick={handleImprimir}
                        className="px-9 py-2 bg-blue-900/90 hover:bg-blue-900/80 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                    >
                        Imprimir
                    </button>
                </div>
            </div>
        </div>
    );
}