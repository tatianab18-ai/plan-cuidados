import { useEffect, useRef, useState } from 'react';

const VIAS_MEDICAMENTO = [
    'V.O',
    'I.V',
    'I.M',
    'S.C',
    'INH',
    'TOP',
    'SNG',
    'SNY',
    'SGT',
    'OFT',
];

const HORAS_MEDICAMENTO = [
    { value: '2h', label: '2 horas' },
    { value: '3h', label: '3 horas' },
    { value: '4h', label: '4 horas' },
    { value: '6h', label: '6 horas' },
    { value: '8h', label: '8 horas' },
    { value: '12h', label: '12 horas' },
    { value: '24h', label: '24 horas' },
];

function obtenerFechaIsoHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function crearIdFila(prefijo) {
    return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function claseCebraFila(index, esSuspendido = false) {
    if (esSuspendido) return 'bg-red-50/40';
    return index % 2 === 0 ? 'bg-white' : 'bg-blue-50/45';
}

function normalizarInterconsultas(lista = []) {
    return lista.map((inter, i) => ({
        id: inter.id ?? `inter-init-${i}`,
        fecha: inter.fecha ?? '',
        especialidad: inter.especialidad ?? '',
        estado: inter.estado === 'REALIZADA' ? 'REALIZADA' : 'PENDIENTE',
    }));
}

function normalizarExamenes(lista = []) {
    return lista.map((ex, i) => ({
        id: ex.id ?? `ex-init-${i}`,
        fecha: ex.fecha ?? '',
        descripcion: ex.descripcion ?? '',
    }));
}

function IconoEliminar() {
    return (
        <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
        </svg>
    );
}

function FlechaSelectTabla() {
    return (
        <svg
            className="pointer-events-none absolute right-0.5 w-3 h-3 text-slate-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
        >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
    );
}

function TextareaExamenAuto({ id, name, value, onChange, inputRef }) {
    function ajustarAltura(el) {
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
    }

    useEffect(() => {
        ajustarAltura(inputRef?.current);
    }, [value, inputRef]);

    return (
        <textarea
            ref={inputRef}
            id={id}
            name={name}
            rows={1}
            value={value}
            placeholder="Escribir examen o procedimiento"
            onChange={(e) => {
                onChange(e.target.value);
                ajustarAltura(e.target);
            }}
            className="w-full text-xs font-semibold uppercase text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1.5 py-1 resize-none"
        />
    );
}

export default function TabPlanCuidados2({
                                             paciente,
                                             fechaSeleccionada,
                                             medicamentos = [],
                                             onChangeMedicamentos,
                                             interconsultasIniciales = [],
                                             examenesIniciales = [],
                                             onGuardarPlan2,
                                             onAbrirImpresion,
                                         }) {
    const formRef = useRef(null);
    const focusRefs = useRef({});

    const clavePacienteFecha = `${paciente?.historiaClinica ?? ''}-${fechaSeleccionada ?? ''}`;
    const interconsultasInitRef = useRef(interconsultasIniciales);
    const examenesInitRef = useRef(examenesIniciales);
    interconsultasInitRef.current = interconsultasIniciales;
    examenesInitRef.current = examenesIniciales;

    const [interconsultas, setInterconsultas] = useState(() =>
        normalizarInterconsultas(interconsultasIniciales)
    );
    const [examenes, setExamenes] = useState(() =>
        normalizarExamenes(examenesIniciales)
    );

    // Rehidratar SOLO cuando cambie el paciente o la fecha
    const clavePreviaRef = useRef(clavePacienteFecha);
    useEffect(() => {
        if (clavePreviaRef.current === clavePacienteFecha) return;
        clavePreviaRef.current = clavePacienteFecha;

        setInterconsultas(normalizarInterconsultas(interconsultasInitRef.current));
        setExamenes(normalizarExamenes(examenesInitRef.current));
    }, [clavePacienteFecha]);

    function enfocarFila(id) {
        setTimeout(() => {
            focusRefs.current[id]?.focus();
        }, 0);
    }

    // --- Medicamentos (estado controlado por el padre via onChangeMedicamentos) ---
    function actualizarMedicamentosPadre(transformador) {
        if (!onChangeMedicamentos) return;
        onChangeMedicamentos((prev) => transformador(Array.isArray(prev) ? prev : []));
    }

    function agregarFilaMedicamento() {
        const id = crearIdFila('med');
        actualizarMedicamentosPadre((prev) => [
            ...prev,
            {
                id,
                fecha: obtenerFechaIsoHoy(),
                nombre: '',
                concentracion: '',
                dosis: '',
                via: 'V.O',
                hora: '8h',
                estado: 'ACTIVO',
            },
        ]);
        enfocarFila(id);
    }

    function actualizarMedicamento(id, campo, valor) {
        actualizarMedicamentosPadre((prev) =>
            prev.map((fila) => (fila.id === id ? { ...fila, [campo]: valor } : fila))
        );
    }

    function alternarEstadoMedicamento(id) {
        actualizarMedicamentosPadre((prev) =>
            prev.map((fila) =>
                fila.id === id
                    ? {
                        ...fila,
                        estado: fila.estado === 'ACTIVO' ? 'SUSPENDIDO' : 'ACTIVO',
                    }
                    : fila
            )
        );
    }

    function eliminarMedicamento(id) {
        delete focusRefs.current[id];
        actualizarMedicamentosPadre((prev) => prev.filter((fila) => fila.id !== id));
    }

    // --- Interconsultas ---
    function agregarFilaInterconsulta() {
        const id = crearIdFila('inter');
        setInterconsultas((prev) => [
            ...prev,
            {
                id,
                fecha: obtenerFechaIsoHoy(),
                especialidad: '',
                estado: 'PENDIENTE',
            },
        ]);
        enfocarFila(id);
    }

    function actualizarInterconsulta(id, campo, valor) {
        setInterconsultas((prev) =>
            prev.map((fila) => (fila.id === id ? { ...fila, [campo]: valor } : fila))
        );
    }

    function eliminarInterconsulta(id) {
        delete focusRefs.current[id];
        setInterconsultas((prev) => prev.filter((fila) => fila.id !== id));
    }

    // --- Exámenes ---
    function agregarFilaExamen() {
        const id = crearIdFila('ex');
        setExamenes((prev) => [
            ...prev,
            {
                id,
                fecha: obtenerFechaIsoHoy(),
                descripcion: '',
            },
        ]);
        enfocarFila(id);
    }

    function actualizarExamen(id, campo, valor) {
        setExamenes((prev) =>
            prev.map((fila) => (fila.id === id ? { ...fila, [campo]: valor } : fila))
        );
    }

    function eliminarExamen(id) {
        delete focusRefs.current[id];
        setExamenes((prev) => prev.filter((fila) => fila.id !== id));
    }

    function handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        onGuardarPlan2?.(formData, {
            historiaClinica: paciente?.historiaClinica ?? '',
            fechaPlan: fechaSeleccionada,
            medicamentos,
            interconsultas,
            examenes,
        });
    }

    function handleImprimir() {
        if (onAbrirImpresion) {
            const formData = formRef.current ? new FormData(formRef.current) : new FormData();
            onAbrirImpresion(formData, {
                paciente,
                fechaPlan: fechaSeleccionada,
                medicamentos,
                interconsultas,
                examenes,
            });
            return;
        }
        window.print();
    }

    return (
        <form
            ref={formRef}
            id="tablaMedicamentos"
            onSubmit={handleSubmit}
            className="space-y-2.5"
        >
            <input
                type="hidden"
                name="historiaClinica"
                value={paciente?.historiaClinica ?? ''}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* COLUMNA IZQUIERDA: MEDICAMENTOS (7 de 12 columnas) */}
                <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col overflow-hidden min-h-[480px]">
                    <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3">
                        <h2 className="text-sm font-extrabold text-blue-900/90 uppercase tracking-wide">
                            MEDICAMENTOS
                        </h2>
                        <button
                            type="button"
                            onClick={agregarFilaMedicamento}
                            className="no-print px-5 py-2 bg-blue-900/90 hover:bg-blue-900/80 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                        >
                            + Agregar fila
                        </button>
                    </div>

                    <div className="flex-1 overflow-x-auto overflow-y-auto custom-scroll max-h-[430px]">
                        <table className="w-full text-left border-collapse min-w-[680px]">
                            <thead className="sticky top-0 z-10 bg-[#DFE6F7] text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
                            <tr>
                                <th className="py-2.5 pl-6 pr-2 w-[18%]">FECHA</th>
                                <th className="py-2.5 px-2 w-[23%]">MEDICAMENTOS</th>
                                <th className="py-2.5 px-2 w-[10%]">MG/GR</th>
                                <th className="py-2.5 px-2 w-[12%]">DOSIS</th>
                                <th className="py-2.5 px-2 w-[8%]">VIA</th>
                                <th className="py-2.5 px-2 w-[11%]">HORA</th>
                                <th className="py-2.5 px-2 w-[11%]">ESTADO</th>
                                <th className="py-2.5 pl-2 pr-5 w-[7%] text-center">ACCION</th>
                            </tr>
                            </thead>
                            <tbody
                                id="tablaMedicamentosBody"
                                className="divide-y divide-slate-200/80 text-xs font-semibold text-slate-800"
                            >
                            {medicamentos.map((med, index) => {
                                const rowId = med.id ?? `med-row-${index}`;
                                const esSuspendido = med.estado === 'SUSPENDIDO';
                                return (
                                    <tr
                                        key={rowId}
                                        data-estado={med.estado ?? 'ACTIVO'}
                                        className={`fila-medicamento transition ${claseCebraFila(
                                            index,
                                            esSuspendido
                                        )}`}
                                    >
                                        <td className="py-2.5 pl-5 pr-2">
                                            <input
                                                type="date"
                                                name="medFecha[]"
                                                value={med.fecha ?? med.fechaIso ?? ''}
                                                onChange={(e) =>
                                                    actualizarMedicamento(rowId, 'fecha', e.target.value)
                                                }
                                                className="campo-med-fecha w-auto text-[11.5px] font-semibold text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1 py-0.5"
                                            />
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <input
                                                ref={(el) => {
                                                    focusRefs.current[rowId] = el;
                                                }}
                                                type="text"
                                                name="medNombre[]"
                                                value={med.nombre ?? ''}
                                                placeholder="Medicamento"
                                                onChange={(e) =>
                                                    actualizarMedicamento(rowId, 'nombre', e.target.value)
                                                }
                                                className="w-full text-xs font-semibold uppercase text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1.5 py-1"
                                            />
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <input
                                                type="text"
                                                name="medConcentracion[]"
                                                value={med.concentracion ?? ''}
                                                placeholder="5 MG"
                                                onChange={(e) =>
                                                    actualizarMedicamento(
                                                        rowId,
                                                        'concentracion',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full text-xs font-semibold uppercase text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1.5 py-1"
                                            />
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <input
                                                type="text"
                                                name="medDosis[]"
                                                value={med.dosis ?? ''}
                                                placeholder="1 TABLETA"
                                                onChange={(e) =>
                                                    actualizarMedicamento(rowId, 'dosis', e.target.value)
                                                }
                                                className="w-full text-xs font-semibold uppercase text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1.5 py-1"
                                            />
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <div className="relative inline-flex items-center w-full">
                                                <select
                                                    name="medVia[]"
                                                    value={med.via ?? 'V.O'}
                                                    onChange={(e) =>
                                                        actualizarMedicamento(rowId, 'via', e.target.value)
                                                    }
                                                    className="appearance-none w-full bg-transparent text-xs font-semibold text-slate-800 pr-4 py-1 focus:outline-none cursor-pointer"
                                                >
                                                    {VIAS_MEDICAMENTO.map((via) => (
                                                        <option key={via} value={via}>
                                                            {via}
                                                        </option>
                                                    ))}
                                                </select>
                                                <FlechaSelectTabla />
                                            </div>
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <div className="relative inline-flex items-center w-full">
                                                <select
                                                    name="medHora[]"
                                                    value={med.hora ?? '8h'}
                                                    onChange={(e) =>
                                                        actualizarMedicamento(rowId, 'hora', e.target.value)
                                                    }
                                                    className="appearance-none w-full bg-transparent text-xs font-semibold text-slate-800 pr-4 py-1 focus:outline-none cursor-pointer"
                                                >
                                                    {HORAS_MEDICAMENTO.map((h) => (
                                                        <option key={h.value} value={h.value}>
                                                            {h.label}
                                                        </option>
                                                    ))}
                                                </select>
                                                <FlechaSelectTabla />
                                            </div>
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <input
                                                type="hidden"
                                                name="medEstado[]"
                                                value={med.estado ?? 'ACTIVO'}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => alternarEstadoMedicamento(rowId)}
                                                className={`px-3 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wide transition cursor-pointer ${
                                                    esSuspendido
                                                        ? 'bg-red-100 text-red-600'
                                                        : 'bg-emerald-200/80 text-emerald-800'
                                                }`}
                                            >
                                                {med.estado ?? 'ACTIVO'}
                                            </button>
                                        </td>
                                        <td className="py-2.5 pl-2 pr-5 text-center">
                                            <button
                                                type="button"
                                                onClick={() => eliminarMedicamento(rowId)}
                                                title="Eliminar fila"
                                                className="no-print w-7 h-7 mx-auto rounded-lg bg-[#A6A6A6] hover:bg-red-500 text-white flex items-center justify-center transition cursor-pointer"
                                            >
                                                <IconoEliminar />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* COLUMNA DERECHA: INTERCONSULTAS Y LABORATORIOS (5 de 12 columnas) */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                    {/* TARJETA SUPERIOR: INTERCONSULTAS */}
                    <section className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col overflow-hidden flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3">
                            <h2 className="text-sm font-extrabold text-blue-900/90 uppercase tracking-wide">
                                INTERCONSULTAS
                            </h2>
                            <button
                                type="button"
                                onClick={agregarFilaInterconsulta}
                                className="no-print px-5 py-2 bg-blue-900/90 hover:bg-blue-900/80 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                            >
                                + Agregar fila
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scroll max-h-[205px]">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 z-10 bg-[#DFE6F7] text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
                                <tr>
                                    <th className="py-2.5 pl-5 pr-2 w-[24%]">FECHA</th>
                                    <th className="py-2.5 px-2 w-[42%]">INTERCONSULTA</th>
                                    <th className="py-2.5 px-2 w-[22%]">ESTADO</th>
                                    <th className="py-2.5 pl-2 pr-5 w-[12%] text-center">ACCION</th>
                                </tr>
                                </thead>
                                <tbody
                                    id="tablaInterconsultasBody"
                                    className="divide-y divide-slate-200/80 text-xs font-semibold text-slate-800"
                                >
                                {interconsultas.map((inter, index) => (
                                    <tr
                                        key={inter.id}
                                        className={`transition ${claseCebraFila(index)}`}
                                    >
                                        <td className="py-2.5 pl-5 pr-2">
                                            <input
                                                type="date"
                                                name="interFecha[]"
                                                value={inter.fecha}
                                                onChange={(e) =>
                                                    actualizarInterconsulta(inter.id, 'fecha', e.target.value)
                                                }
                                                className="w-auto text-[11.5px] font-semibold text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1 py-0.5"
                                            />
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <input
                                                ref={(el) => {
                                                    focusRefs.current[inter.id] = el;
                                                }}
                                                type="text"
                                                name="interEspecialidad[]"
                                                value={inter.especialidad}
                                                placeholder="Especialidad"
                                                onChange={(e) =>
                                                    actualizarInterconsulta(
                                                        inter.id,
                                                        'especialidad',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full text-xs font-semibold uppercase text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1.5 py-1"
                                            />
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <div className="relative inline-flex items-center w-full">
                                                <select
                                                    name="interEstado[]"
                                                    value={inter.estado}
                                                    onChange={(e) =>
                                                        actualizarInterconsulta(
                                                            inter.id,
                                                            'estado',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="appearance-none w-full bg-transparent text-[11px] font-bold text-slate-700 pr-4 py-1 focus:outline-none cursor-pointer"
                                                >
                                                    <option value="PENDIENTE">PENDIENTE</option>
                                                    <option value="REALIZADA">REALIZADA</option>
                                                </select>
                                                <FlechaSelectTabla />
                                            </div>
                                        </td>
                                        <td className="py-2.5 pl-2 pr-5 text-center">
                                            <button
                                                type="button"
                                                onClick={() => eliminarInterconsulta(inter.id)}
                                                title="Eliminar fila"
                                                className="no-print w-7 h-7 mx-auto rounded-lg bg-[#A6A6A6] hover:bg-red-500 text-white flex items-center justify-center transition cursor-pointer"
                                            >
                                                <IconoEliminar />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* TARJETA INFERIOR: LABORATORIOS, R X, PROCEDIMIENTOS */}
                    <section className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col overflow-hidden flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
                            <h2 className="text-sm font-extrabold text-blue-900/90 uppercase tracking-wide">
                                LABORATORIOS, R X, PROCEDIMIENTOS
                            </h2>
                            <button
                                type="button"
                                onClick={agregarFilaExamen}
                                className="no-print px-5 py-2 bg-blue-900/90 hover:bg-blue-900/80 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                            >
                                + Agregar fila
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scroll max-h-[205px]">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 z-10 bg-[#DFE6F7] text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
                                <tr>
                                    <th className="py-2.5 pl-5 pr-2 w-[24%]">FECHA</th>
                                    <th className="py-2.5 px-2 w-[64%]">TIPO / EXAMEN</th>
                                    <th className="py-2.5 pl-2 pr-5 w-[12%] text-center">ACCION</th>
                                </tr>
                                </thead>
                                <tbody
                                    id="tablaExamenesBody"
                                    className="divide-y divide-slate-200/80 text-xs font-semibold text-slate-800"
                                >
                                {examenes.map((ex, index) => (
                                    <tr
                                        key={ex.id}
                                        className={`transition ${claseCebraFila(index)}`}
                                    >
                                        <td className="py-2.5 pl-5 pr-2">
                                            <input
                                                type="date"
                                                name="examenFecha[]"
                                                value={ex.fecha}
                                                onChange={(e) =>
                                                    actualizarExamen(ex.id, 'fecha', e.target.value)
                                                }
                                                className="w-auto text-[11.5px] font-semibold text-slate-800 bg-transparent focus:bg-white focus:outline-none rounded px-1 py-0.5"
                                            />
                                        </td>
                                        <td className="py-2.5 px-2">
                                            <TextareaExamenAuto
                                                name="examenDescripcion[]"
                                                value={ex.descripcion}
                                                inputRef={{
                                                    get current() {
                                                        return focusRefs.current[ex.id] ?? null;
                                                    },
                                                    set current(el) {
                                                        focusRefs.current[ex.id] = el;
                                                    },
                                                }}
                                                onChange={(val) =>
                                                    actualizarExamen(ex.id, 'descripcion', val)
                                                }
                                            />
                                        </td>
                                        <td className="py-2.5 pl-2 pr-5 text-center">
                                            <button
                                                type="button"
                                                onClick={() => eliminarExamen(ex.id)}
                                                title="Eliminar fila"
                                                className="no-print w-7 h-7 mx-auto rounded-lg bg-[#A6A6A6] hover:bg-red-500 text-white flex items-center justify-center transition cursor-pointer"
                                            >
                                                <IconoEliminar />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>

            {/* Botón Inferior Centrado */}
            <div className="no-print flex justify-center gap-3 mt-3 mb-2">
                <button
                    type="button"
                    onClick={handleImprimir}
                    className="px-9 py-2 bg-blue-900/90 hover:bg-blue-900/80 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                >
                    Imprimir
                </button>
            </div>
        </form>
    );
}