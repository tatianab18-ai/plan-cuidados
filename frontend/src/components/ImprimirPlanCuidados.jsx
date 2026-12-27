import { useCallback, useEffect, useMemo, useRef } from 'react';
import { abrirVentanaImpresion } from '../services/abrirVentanaImpresion';

const ETIQUETAS_RIESGO = {
    ALTO: 'Rojo',
    VIOLETA: 'Violeta',
    MODERADO: 'Amarillo',
    BAJO: 'Verde',
};

const ESTILOS_RIESGO = {
    ALTO: 'bg-red-50 text-red-900 border-red-300',
    VIOLETA: 'bg-purple-50 text-purple-900 border-purple-300',
    MODERADO: 'bg-amber-50 text-amber-900 border-amber-300',
    BAJO: 'bg-emerald-50 text-emerald-900 border-emerald-300',
};

function limpiarTexto(valor) {
    if (typeof valor === 'string') return valor.trim();
    if (typeof valor === 'number') return String(valor);
    return '';
}

function formatearFechaCorta(fecha) {
    const limpio = limpiarTexto(fecha);
    if (!limpio) return '23/12/2026';
    if (limpio.includes('/')) return limpio;
    const partes = limpio.split('-');
    if (partes.length === 3) {
        return `${partes[2].padStart(2, '0')}/${partes[1].padStart(2, '0')}/${partes[0]}`;
    }
    return limpio;
}

function normalizarListaTexto(lista) {
    if (!lista) return [];
    if (typeof lista === 'string') {
        return lista
            .split(/[,;\n]+/)
            .map((item) => item.trim())
            .filter(Boolean);
    }
    if (!Array.isArray(lista)) return [];
    return lista
        .map((item) => {
            if (typeof item === 'string') return item.trim();
            if (item && typeof item === 'object') {
                return String(
                    item.label ??
                    item.nombre ??
                    item.titulo ??
                    item.descripcion ??
                    item.texto ??
                    item.valor ??
                    ''
                ).trim();
            }
            return '';
        })
        .filter(Boolean);
}

function BadgeImpresion({ children }) {
    return (
        <span className="inline-block border border-slate-400 rounded px-1.5 py-0.5 text-[9.5px] font-semibold mr-1 mb-0.5 bg-slate-50 text-slate-800">
            {children}
        </span>
    );
}

function normalizarMedicamentosActivos(medicamentos = []) {
    if (!Array.isArray(medicamentos)) return [];
    return medicamentos.filter((m) => {
        if (!m || typeof m !== 'object') return false;
        const estado = String(m.estado ?? 'ACTIVO').toUpperCase();
        const tieneDatos = Boolean(
            limpiarTexto(m.nombre) ||
            limpiarTexto(m.concentracion) ||
            limpiarTexto(m.dosis)
        );
        return estado !== 'SUSPENDIDO' && tieneDatos;
    });
}

function normalizarInterconsultasImpresion(interconsultas = []) {
    if (!Array.isArray(interconsultas)) return [];
    return interconsultas
        .map((inter, i) => {
            if (typeof inter === 'string') {
                const esp = limpiarTexto(inter);
                return esp ? { id: `inter-${i}`, fecha: '', especialidad: esp, estado: 'PENDIENTE' } : null;
            }
            if (!inter || typeof inter !== 'object') return null;
            const fecha = limpiarTexto(inter.fecha ?? inter.fechaIso);
            const especialidad = limpiarTexto(
                inter.especialidad ?? inter.nombre ?? inter.descripcion ?? inter.titulo
            );
            const estado = limpiarTexto(inter.estado) || 'PENDIENTE';
            if (!fecha && !especialidad && !limpiarTexto(inter.estado)) return null;
            return {
                id: inter.id ?? `inter-${i}`,
                fecha,
                especialidad,
                estado,
            };
        })
        .filter(Boolean);
}

function normalizarExamenesImpresion(examenes = []) {
    if (!Array.isArray(examenes)) return [];
    return examenes
        .map((ex, i) => {
            if (typeof ex === 'string') {
                const desc = limpiarTexto(ex);
                return desc ? { id: `ex-${i}`, fecha: '', descripcion: desc } : null;
            }
            if (!ex || typeof ex !== 'object') return null;
            const fecha = limpiarTexto(ex.fecha ?? ex.fechaIso);
            const descripcion = limpiarTexto(
                ex.descripcion ?? ex.nombre ?? ex.laboratorio ?? ex.examen ?? ex.titulo
            );
            if (!fecha && !descripcion) return null;
            return {
                id: ex.id ?? `ex-${i}`,
                fecha,
                descripcion,
            };
        })
        .filter(Boolean);
}

function normalizarTarjetas(tarjetas = {}, medicamentos = [], fechaPlan = '') {
    const mapaMeds = new Map(
        (Array.isArray(medicamentos) ? medicamentos : []).map((m, idx) => [
            String(m?.id ?? `med-row-${idx}`),
            m,
        ])
    );

    const entradas = Array.isArray(tarjetas)
        ? tarjetas.map((t, idx) => [String(t?.rowId ?? t?.id ?? `tarjeta-${idx}`), t])
        : Object.entries(tarjetas ?? {});

    const normalizadas = entradas
        .map(([rowId, t]) => {
            if (!t || typeof t !== 'object') return null;
            const med = mapaMeds.get(String(rowId)) ?? {};
            const estado = String(t.estado ?? med.estado ?? 'ACTIVO').toUpperCase();
            if (estado === 'SUSPENDIDO') return null;

            const nombre = limpiarTexto(t.nombre ?? t.medicamentos ?? med.nombre);
            const fecha = formatearFechaCorta(t.fecha ?? med.fecha ?? med.fechaIso ?? fechaPlan);
            const riesgo = limpiarTexto(t.riesgo) || 'BAJO';
            const concentracion = limpiarTexto(t.concentracion ?? med.concentracion);
            const dosis = limpiarTexto(t.dosis ?? med.dosis);
            const via = limpiarTexto(t.via ?? med.via) || 'V.O';
            const frecuencia = limpiarTexto(t.frecuencia ?? t.hora ?? med.hora);
            const dilucion = limpiarTexto(t.dilucion ?? t.vehiculo);
            const observaciones = limpiarTexto(t.observaciones ?? t.notas ?? t.indicaciones);
            const enfResponsable = limpiarTexto(t.enfResponsable ?? t.enfermeroResponsable);
            const horarios = normalizarListaTexto(t.horarios ?? t.horas ?? t.aplicaciones);
            const horaM = limpiarTexto(t.horaM);
            const horaT = limpiarTexto(t.horaT);
            const horaN = limpiarTexto(t.horaN);
            const franjas = [horaM, horaT, horaN].filter(Boolean);

            const tieneDatos = Boolean(
                nombre ||
                concentracion ||
                dosis ||
                via ||
                frecuencia ||
                dilucion ||
                observaciones ||
                enfResponsable ||
                horarios.length ||
                franjas.length
            );
            if (!tieneDatos) return null;

            return {
                id: rowId,
                nombre: nombre || 'MEDICAMENTO',
                fecha,
                riesgo,
                concentracion,
                dosis,
                via,
                frecuencia,
                dilucion,
                observaciones,
                enfResponsable,
                horarios,
                horaM,
                horaT,
                horaN,
                franjas,
            };
        })
        .filter(Boolean);

    if (normalizadas.length > 0) return normalizadas;

    return normalizarMedicamentosActivos(medicamentos).map((m, idx) => ({
        id: String(m?.id ?? `med-${idx}`),
        nombre: limpiarTexto(m?.nombre) || 'MEDICAMENTO',
        fecha: formatearFechaCorta(m?.fecha ?? m?.fechaIso ?? fechaPlan),
        riesgo: 'BAJO',
        concentracion: limpiarTexto(m?.concentracion),
        dosis: limpiarTexto(m?.dosis),
        via: limpiarTexto(m?.via) || 'V.O',
        frecuencia: limpiarTexto(m?.hora),
        dilucion: '',
        observaciones: '',
        enfResponsable: '',
        horarios: [],
        horaM: '',
        horaT: '',
        horaN: '',
        franjas: [],
    }));
}

function TarjetaMedicamentoImpresion({ tarjeta }) {
    const riesgoKey = String(tarjeta.riesgo ?? 'BAJO').toUpperCase();
    const riesgoLabel = ETIQUETAS_RIESGO[riesgoKey] ?? (tarjeta.riesgo || 'Verde');
    const riesgoClasses =
        ESTILOS_RIESGO[riesgoKey] ?? 'bg-white text-slate-800 border-slate-300';

    const turnos = [
        { label: 'M', valor: tarjeta.horaM || tarjeta.horarios?.[0] || '' },
        { label: 'T', valor: tarjeta.horaT || tarjeta.horarios?.[1] || '' },
        { label: 'N', valor: tarjeta.horaN || tarjeta.horarios?.[2] || '' },
    ];

    return (
        <article
            className="tarjeta-print-10 bg-white rounded-xl border border-slate-300 overflow-hidden break-inside-avoid flex flex-col"
            style={{
                pageBreakInside: 'avoid',
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact',
            }}
        >
            {/* Cabecera NOMBRE + FECHA */}
            <div
                className="bg-[#DFE6F7] px-3 py-1.5 flex items-center justify-between gap-2"
                style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
            >
                <div className="min-w-0 flex-1">
                    <div className="text-[8.5px] font-bold uppercase tracking-wider text-slate-500 leading-none">
                        NOMBRE
                    </div>
                    <div className="text-[12.5px] font-extrabold uppercase text-slate-800 leading-tight truncate mt-0.5">
                        {tarjeta.nombre}
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[8.5px] font-extrabold uppercase text-slate-500">
                        FECHA
                    </span>
                    <div className="bg-white rounded-md px-2 py-0.5 text-[10px] font-extrabold text-slate-800 border border-slate-200 tabular-nums">
                        {tarjeta.fecha}
                    </div>
                </div>
            </div>

            {/* Cuerpo compacto (2x5 = 10 por hoja vertical) */}
            <div className="p-2 grid grid-cols-12 gap-1.5 items-start">
                {/* RIESGO + NOTAS */}
                <div className="col-span-4 flex flex-col gap-1 min-w-0">
                    <div>
                        <div className="text-[8.5px] font-extrabold uppercase text-slate-800 leading-none mb-0.5">
                            RIESGO
                        </div>
                        <div
                            className={`w-full rounded-md border px-2 py-0.5 text-[10px] font-semibold truncate ${riesgoClasses}`}
                            style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
                        >
                            {riesgoLabel}
                        </div>
                    </div>

                    <div>
                        <div className="text-[8.5px] font-extrabold uppercase text-slate-800 leading-none mb-0.5">
                            NOTAS
                        </div>
                        <div className="h-[44px] w-full rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-[9px] leading-tight overflow-hidden break-words">
                            {tarjeta.observaciones ? (
                                <span className="text-slate-800 font-medium">{tarjeta.observaciones}</span>
                            ) : (
                                <span className="text-slate-400">Ej: D/100 SSN...</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* MG/GR, CADA, DOSIS, VÍA + TURNO/HORA + ENF. RESP. */}
                <div className="col-span-8 flex flex-col gap-1 min-w-0">
                    <div className="grid grid-cols-12 gap-1 items-start">
                        <div className="col-span-7 grid grid-cols-2 gap-1">
                            <div className="rounded-lg border border-slate-300 bg-white px-1 py-1 text-center">
                                <div className="text-[8px] font-bold uppercase text-slate-500 leading-none">
                                    MG/GR
                                </div>
                                <div className="text-[10.5px] font-extrabold uppercase text-slate-800 leading-tight truncate mt-0.5">
                                    {tarjeta.concentracion || '—'}
                                </div>
                            </div>

                            <div className="rounded-lg border border-slate-300 bg-white px-1 py-1 text-center">
                                <div className="text-[8px] font-bold uppercase text-slate-500 leading-none">
                                    CADA
                                </div>
                                <div className="text-[10.5px] font-extrabold uppercase text-slate-800 leading-tight truncate mt-0.5">
                                    {tarjeta.frecuencia || '—'}
                                </div>
                            </div>

                            <div className="rounded-lg border border-slate-300 bg-white px-1 py-1 text-center">
                                <div className="text-[8px] font-bold uppercase text-slate-500 leading-none">
                                    DOSIS
                                </div>
                                <div className="text-[10.5px] font-extrabold uppercase text-slate-800 leading-tight truncate mt-0.5">
                                    {tarjeta.dosis || '—'}
                                </div>
                            </div>

                            <div className="rounded-lg border border-slate-300 bg-white px-1 py-1 text-center">
                                <div className="text-[8px] font-bold uppercase text-slate-500 leading-none">
                                    VÍA
                                </div>
                                <div className="text-[10.5px] font-extrabold uppercase text-slate-800 leading-tight truncate mt-0.5">
                                    {tarjeta.via || 'V.O'}
                                </div>
                            </div>
                        </div>

                        <div className="col-span-5 min-w-0">
                            <div className="grid grid-cols-12 text-[8px] font-extrabold uppercase text-slate-800 mb-0.5 text-center leading-none">
                                <span className="col-span-4">TUR</span>
                                <span className="col-span-8">HORA</span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                                {turnos.map((t) => (
                                    <div
                                        key={t.label}
                                        className="grid grid-cols-12 rounded-md border border-slate-300 bg-white overflow-hidden"
                                    >
                                        <span className="col-span-4 py-0.5 text-center text-[9px] font-extrabold text-slate-800 border-r border-slate-300 leading-none">
                                            {t.label}
                                        </span>
                                        <span className="col-span-8 py-0.5 px-1 text-center text-[9px] font-semibold text-slate-600 tabular-nums truncate leading-none">
                                            {t.valor || '--:--'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 min-w-0">
                        <span className="shrink-0 whitespace-nowrap text-[8.5px] font-extrabold uppercase text-slate-800">
                            ENF. RESP.:
                        </span>
                        <div className="flex-1 min-w-0 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[9.5px] truncate">
                            {tarjeta.enfResponsable ? (
                                <span className="font-semibold text-slate-800">
                                    {tarjeta.enfResponsable}
                                </span>
                            ) : (
                                <span className="text-slate-400">Nombre...</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}

function SeccionInterconsultasYExamenes({ interconsultas = [], examenes = [] }) {
    const inters = useMemo(
        () => normalizarInterconsultasImpresion(interconsultas),
        [interconsultas]
    );
    const exs = useMemo(
        () => normalizarExamenesImpresion(examenes),
        [examenes]
    );

    return (
        <div className="grid grid-cols-2 gap-3.5 items-start">
            <article className="border border-slate-300 rounded-md overflow-hidden break-inside-avoid">
                <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 tracking-wide">
                    Interconsultas
                </div>
                {inters.length === 0 ? (
                    <p className="px-3 py-2.5 text-[10.5px] text-slate-500">
                        Sin interconsultas registradas.
                    </p>
                ) : (
                    <table className="w-full text-[10.5px] border-collapse">
                        <thead>
                        <tr className="bg-slate-50 text-[#0F3D73] border-b border-slate-200 text-left">
                            <th className="px-2.5 py-1.5 font-bold">Fecha</th>
                            <th className="px-2.5 py-1.5 font-bold">Especialidad</th>
                            <th className="px-2.5 py-1.5 font-bold">Estado</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                        {inters.map((inter, i) => (
                            <tr key={inter.id ?? i}>
                                <td className="px-2.5 py-1.5 whitespace-nowrap">
                                    {inter.fecha || '—'}
                                </td>
                                <td className="px-2.5 py-1.5 font-semibold uppercase text-slate-800">
                                    {inter.especialidad || '—'}
                                </td>
                                <td className="px-2.5 py-1.5">
                                    <BadgeImpresion>{inter.estado || 'PENDIENTE'}</BadgeImpresion>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </article>

            <article className="border border-slate-300 rounded-md overflow-hidden break-inside-avoid">
                <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 tracking-wide">
                    Laboratorios / RX / Procedimientos
                </div>
                {exs.length === 0 ? (
                    <p className="px-3 py-2.5 text-[10.5px] text-slate-500">
                        Sin exámenes registrados.
                    </p>
                ) : (
                    <table className="w-full text-[10.5px] border-collapse">
                        <thead>
                        <tr className="bg-slate-50 text-[#0F3D73] border-b border-slate-200 text-left">
                            <th className="px-2.5 py-1.5 font-bold">Fecha</th>
                            <th className="px-2.5 py-1.5 font-bold">Descripción</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                        {exs.map((ex, i) => (
                            <tr key={ex.id ?? i}>
                                <td className="px-2.5 py-1.5 whitespace-nowrap">
                                    {ex.fecha || '—'}
                                </td>
                                <td className="px-2.5 py-1.5 font-semibold uppercase text-slate-800">
                                    {ex.descripcion || '—'}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </article>
        </div>
    );
}

function VistaPlan2({ medicamentos = [], interconsultas = [], examenes = [], tarjetas = {} }) {
    const medsActivos = useMemo(() => normalizarMedicamentosActivos(medicamentos), [medicamentos]);

    return (
        <div className="space-y-3.5">
            <article className="border border-slate-300 rounded-md overflow-hidden break-inside-avoid">
                <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 tracking-wide">
                    Medicamentos activos
                </div>
                {medsActivos.length === 0 ? (
                    <p className="px-3 py-2.5 text-[10.5px] text-slate-500">
                        Sin medicamentos activos registrados.
                    </p>
                ) : (
                    <table className="w-full text-[10.5px] border-collapse">
                        <thead>
                        <tr className="bg-slate-50 text-[#0F3D73] border-b border-slate-200 text-left">
                            <th className="px-2.5 py-1.5 font-bold">Fecha</th>
                            <th className="px-2.5 py-1.5 font-bold">Medicamentos</th>
                            <th className="px-2.5 py-1.5 font-bold">MG/GR</th>
                            <th className="px-2.5 py-1.5 font-bold">Dosis</th>
                            <th className="px-2.5 py-1.5 font-bold">Vía</th>
                            <th className="px-2.5 py-1.5 font-bold">Hora</th>
                            <th className="px-2.5 py-1.5 font-bold">Suspendido</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                        {medsActivos.map((med, i) => {
                            const rowId = String(med.id ?? `med-row-${i}`);
                            const meta = tarjetas?.[rowId] ?? {};
                            const mtn = [meta.horaM, meta.horaT, meta.horaN]
                                .map(limpiarTexto)
                                .filter(Boolean)
                                .join('/');
                            return (
                                <tr key={rowId}>
                                    <td className="px-2.5 py-1.5 whitespace-nowrap">
                                        {limpiarTexto(med.fecha) || '—'}
                                    </td>
                                    <td className="px-2.5 py-1.5 font-bold uppercase text-slate-800">
                                        {limpiarTexto(med.nombre)}
                                    </td>
                                    <td className="px-2.5 py-1.5">
                                        {limpiarTexto(med.concentracion) || '—'}
                                    </td>
                                    <td className="px-2.5 py-1.5">{limpiarTexto(med.dosis) || '—'}</td>
                                    <td className="px-2.5 py-1.5">{limpiarTexto(med.via) || 'V.O'}</td>
                                    <td className="px-2.5 py-1.5">{limpiarTexto(med.hora) || '—'}</td>
                                    <td className="px-2.5 py-1.5">{mtn || '—'}</td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                )}
            </article>

            <SeccionInterconsultasYExamenes
                interconsultas={interconsultas}
                examenes={examenes}
            />
        </div>
    );
}

function VistaTarjetasMedicamentos({
                                       tarjetas = {},
                                       medicamentos = [],
                                       interconsultas = [],
                                       examenes = [],
                                       fechaPlan = '',
                                   }) {
    const listaTarjetas = useMemo(
        () => normalizarTarjetas(tarjetas, medicamentos, fechaPlan),
        [tarjetas, medicamentos, fechaPlan]
    );

    const interconsultasNorm = useMemo(
        () => normalizarInterconsultasImpresion(interconsultas),
        [interconsultas]
    );
    const examenesNorm = useMemo(
        () => normalizarExamenesImpresion(examenes),
        [examenes]
    );

    const tieneInterconsultas = interconsultasNorm.length > 0;
    const tieneExamenes = examenesNorm.length > 0;

    return (
        <div className="space-y-4">
            {listaTarjetas.length === 0 ? (
                <div className="border border-slate-300 rounded-md p-6 text-center text-[11.5px] text-slate-500">
                    No hay tarjetas de medicamentos activas para imprimir.
                </div>
            ) : (
                <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-5 items-stretch">
                        {listaTarjetas.slice(0, 10).map((t) => (
                            <TarjetaMedicamentoImpresion key={t.id} tarjeta={t} />
                        ))}
                    </div>
                </div>
            )}

            {(tieneInterconsultas || tieneExamenes) && (
                <SeccionInterconsultasYExamenes
                    interconsultas={interconsultasNorm}
                    examenes={examenesNorm}
                />
            )}
        </div>
    );
}

export default function ImprimirPlanCuidados({
                                                 modo = 'plan',
                                                 paciente,
                                                 fechaPlan,
                                                 plan = {},
                                                 medicamentos = [],
                                                 interconsultas = [],
                                                 examenes = [],
                                                 tarjetas = {},
                                                 incluirAnexos = false,
                                                 soloHoja = false,
                                                 onCerrar,
                                             }) {
    const hojaRef = useRef(null);
    const autoAbiertoRef = useRef(false);

    const interconsultasEfectivas = useMemo(
        () =>
            Array.isArray(interconsultas) && interconsultas.length > 0
                ? interconsultas
                : paciente?.interconsultas ?? [],
        [interconsultas, paciente?.interconsultas]
    );

    const examenesEfectivos = useMemo(
        () =>
            Array.isArray(examenes) && examenes.length > 0
                ? examenes
                : paciente?.examenes ?? [],
        [examenes, paciente?.examenes]
    );

    const interconsultasAnexo = useMemo(
        () => normalizarInterconsultasImpresion(interconsultasEfectivas),
        [interconsultasEfectivas]
    );
    const examenesAnexo = useMemo(
        () => normalizarExamenesImpresion(examenesEfectivos),
        [examenesEfectivos]
    );

    const datosPlan = useMemo(() => {
        const p = plan ?? {};
        const domTxt = limpiarTexto(p.dominiosTexto ?? p.dominios ?? p.nanda);
        const riesgoClinTxt = limpiarTexto(p.riesgosClinicosTexto ?? p.riesgosClinicos);
        const pielTxt = limpiarTexto(p.riesgoPiel ?? p.lesionesPiel ?? p.piel);
        const fechaPielTxt = limpiarTexto(p.fechaRevisionPiel ?? p.fechaPiel);
        const riesgoIndTxt = limpiarTexto(p.riesgosIndividualesTexto ?? p.riesgosIndividuales);
        const comTxt = limpiarTexto(p.comentarios ?? p.observaciones);

        const dietaIndTxt = limpiarTexto(p.dietaIndicada ?? p.dieta);
        const tagsDieta = normalizarListaTexto(p.tagsDieta ?? p.dietas);
        const tipoDietaTxt = limpiarTexto(p.tipoDietaTexto ?? p.tipoNutricion);
        const freqTxt = limpiarTexto(p.frecuenciaTexto ?? p.frecuencia);
        const oxiTxt = limpiarTexto(p.oxigenoterapia ?? p.oxigeno);
        const vigTxt = limpiarTexto(p.vigilanciaTexto ?? p.vigilancia);
        const alertasVigilancia = normalizarListaTexto(p.alertasVigilancia ?? p.alertas);
        const terapias = normalizarListaTexto(p.terapias);

        const seguridadTags = normalizarListaTexto(p.seguridadTags ?? p.seguridad);
        const movilizacionTags = normalizarListaTexto(p.movilizacionTags ?? p.movilizacion);
        const liqTxt = limpiarTexto(p.controlLiquidosTexto ?? p.controlLiquidos);
        const aislTxt = limpiarTexto(p.aislamientoTexto ?? p.aislamiento);
        const herTxt = limpiarTexto(p.heridaTexto ?? p.herida ?? p.curacion);

        const sondasTxt = limpiarTexto(p.sondasTexto ?? p.sondas);
        const sondaVesTxt = limpiarTexto(p.sondaVesicalTexto ?? p.sondaVesical);
        const drenesTxt = limpiarTexto(p.drenesTexto ?? p.drenes);
        const accesosTxt = limpiarTexto(p.accesosVenososTexto ?? p.accesosVenosos);

        const mostrarBloque1 = Boolean(
            domTxt || riesgoClinTxt || pielTxt || fechaPielTxt || riesgoIndTxt || comTxt
        );
        const mostrarBloque2 = Boolean(
            dietaIndTxt ||
            tagsDieta.length ||
            tipoDietaTxt ||
            freqTxt ||
            oxiTxt ||
            vigTxt ||
            alertasVigilancia.length ||
            terapias.length
        );
        const mostrarBloque3 = Boolean(
            seguridadTags.length || movilizacionTags.length || liqTxt || aislTxt || herTxt
        );
        const mostrarBloque4 = Boolean(sondasTxt || sondaVesTxt || drenesTxt || accesosTxt);

        return {
            domTxt,
            riesgoClinTxt,
            pielTxt,
            fechaPielTxt,
            riesgoIndTxt,
            comTxt,
            dietaIndTxt,
            tagsDieta,
            tipoDietaTxt,
            freqTxt,
            oxiTxt,
            vigTxt,
            alertasVigilancia,
            terapias,
            seguridadTags,
            movilizacionTags,
            liqTxt,
            aislTxt,
            herTxt,
            sondasTxt,
            sondaVesTxt,
            drenesTxt,
            accesosTxt,
            mostrarBloque1,
            mostrarBloque2,
            mostrarBloque3,
            mostrarBloque4,
        };
    }, [plan]);

    const medicamentosActivos = useMemo(
        () => normalizarMedicamentosActivos(medicamentos),
        [medicamentos]
    );

    const diagnosticosPaciente = limpiarTexto(paciente?.diagnosticos ?? paciente?.diagnostico);
    const boletaPaciente = limpiarTexto(paciente?.boletaEntregadaA);
    const pesoPaciente = limpiarTexto(paciente?.peso);

    const mostrarCabeceraPaciente = Boolean(paciente) && modo === 'plan';
    const mostrarAnexo = modo === 'plan' && incluirAnexos;
    const textoPagina = mostrarAnexo ? '1 de 2' : '1 de 1';
    const subtituloDocumento =
        modo === 'plan2'
            ? 'PLAN DE CUIDADOS 2 · MEDICAMENTOS, INTERCONSULTAS Y EXÁMENES'
            : modo === 'tarjetas'
                ? 'TARJETA DE MEDICAMENTOS · ADMINISTRACIÓN'
                : 'PLAN DE CUIDADOS DE ENFERMERIA';

    const handleImprimirEnPestana = useCallback(
        ({ cerrarDespues = false, autoPrint = true } = {}) => {
            const htmlHoja = hojaRef.current?.innerHTML;
            const hc = paciente?.historiaClinica ? ` - ${paciente.historiaClinica}` : '';
            const titulo =
                modo === 'plan2'
                    ? `CEF-PD09-FO02 · Plan de cuidados 2${hc}`
                    : modo === 'tarjetas'
                        ? `CEF-PD09-FO02 · Tarjeta de medicamentos${hc}`
                        : `CEF-PD09-FO02 · Plan de cuidados${hc}`;

            const abierta = abrirVentanaImpresion({
                htmlHoja,
                titulo,
                autoPrint,
            });

            if (abierta) {
                if (cerrarDespues) onCerrar?.();
                return true;
            }

            window.print();
            return false;
        },
        [modo, paciente?.historiaClinica, onCerrar]
    );

    useEffect(() => {
        if (soloHoja) return;

        const handleAfterPrint = () => {
            onCerrar?.();
        };
        window.addEventListener('afterprint', handleAfterPrint);

        if (!autoAbiertoRef.current) {
            autoAbiertoRef.current = true;
            const timer = window.setTimeout(() => {
                handleImprimirEnPestana({ cerrarDespues: true, autoPrint: true });
            }, 0);
            return () => {
                window.clearTimeout(timer);
                window.removeEventListener('afterprint', handleAfterPrint);
            };
        }

        return () => {
            window.removeEventListener('afterprint', handleAfterPrint);
        };
    }, [soloHoja, onCerrar, handleImprimirEnPestana]);

    const sinDatosPlan =
        modo === 'plan' &&
        !datosPlan.mostrarBloque1 &&
        !datosPlan.mostrarBloque2 &&
        !datosPlan.mostrarBloque3 &&
        !datosPlan.mostrarBloque4;

    const hojaContenido = (
        <div
            ref={hojaRef}
            data-hoja-impresion="true"
            className="max-w-[1150px] mx-auto bg-white p-5 print:p-0 shadow-sm print:shadow-none"
            style={{
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact',
            }}
        >
            {/* 1. ENCABEZADO INSTITUCIONAL DE CALIDAD */}
            <header className="grid grid-cols-12 items-center border-b border-slate-300 pb-2.5 mb-2.5 text-[11px]">
                <div className="col-span-3 flex items-center">
                    <img
                        src="/images/logo-hospital.jpeg"
                        alt="Hospital Universitario San José"
                        className="h-12 w-auto object-contain"
                    />
                </div>

                <div className="col-span-5 text-center leading-tight">
                    <p className="font-bold text-[#0F3D73] text-[11.5px]">Anexo al procedimiento CEF-PD09</p>
                    <p className="font-extrabold text-slate-800 text-[12.5px] uppercase mt-0.5">
                        {subtituloDocumento}
                    </p>
                    <p className="font-bold text-slate-700 text-[11.5px] uppercase">
                        SERVICIO DE URGENCIAS E INTERNACIÓN ADULTOS
                    </p>
                </div>

                <div className="col-span-2 text-center text-[10px] font-bold text-slate-700 leading-tight border-l border-r border-slate-200 px-2">
                    <p>COPIA NO CONTROLADA</p>
                    <p>CONTROL DOCUMENTAL</p>
                    <p>OFICINA PLANEACION</p>
                </div>

                <div className="col-span-2 pl-3 text-[10.5px] leading-snug text-slate-700">
                    <p>
                        <span className="font-bold">Página:</span> {textoPagina}
                    </p>
                    <p>
                        <span className="font-bold">Código:</span> CEF-PD09-FO02
                    </p>
                    <p>
                        <span className="font-bold">Versión:</span> 04
                    </p>
                    <p>
                        <span className="font-bold">Fecha:</span> {fechaPlan || 'Noviembre de 2025'}
                    </p>
                </div>
            </header>

            {/* 2. DATOS DE IDENTIFICACIÓN DEL PACIENTE (SOLO EN MODO PLAN) */}
            {mostrarCabeceraPaciente && (
                <section className="bg-slate-50 border border-slate-200 rounded-md px-3.5 py-2 mb-3 text-[11px] leading-relaxed">
                    <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-2 truncate">
                            <span className="text-slate-500 font-semibold">Historia clínica:</span>{' '}
                            <strong>{paciente.historiaClinica}</strong>
                        </div>
                        <div className="col-span-3 truncate">
                            <span className="text-slate-500 font-semibold">Paciente:</span>{' '}
                            <strong>{paciente.nombreCompleto}</strong>
                        </div>
                        <div className="col-span-1 truncate">
                            <span className="text-slate-500 font-semibold">Ingreso:</span>{' '}
                            <strong>{paciente.numeroIngreso}</strong>
                        </div>
                        <div className="col-span-2 truncate">
                            <span className="text-slate-500 font-semibold">Procedencia:</span>{' '}
                            <strong>{paciente.procedencia}</strong>
                        </div>
                        <div className="col-span-1 truncate">
                            <span className="text-slate-500 font-semibold">Edad:</span>{' '}
                            <strong>{paciente.edad}</strong>
                        </div>
                        <div className="col-span-2 truncate">
                            <span className="text-slate-500 font-semibold">Fecha de Ingreso:</span>{' '}
                            <strong>{paciente.fechaIngreso}</strong>
                        </div>
                        <div className="col-span-1 truncate">
                            <span className="text-slate-500 font-semibold">Esp:</span>{' '}
                            <strong>{paciente.especialidad}</strong>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-2 mt-1 pt-1 border-t border-slate-200/70">
                        <div className="col-span-2 truncate">
                            <span className="text-slate-500 font-semibold">Entidad:</span>{' '}
                            <strong>{paciente.entidad}</strong>
                        </div>
                        <div className="col-span-2 truncate">
                            <span className="text-slate-500 font-semibold">Teléfono:</span>{' '}
                            <strong>{paciente.telefono}</strong>
                        </div>
                        <div className="col-span-3 truncate">
                            <span className="text-slate-500 font-semibold">Boleta Entregada A:</span>{' '}
                            {boletaPaciente && <strong>{boletaPaciente}</strong>}
                        </div>
                        <div className="col-span-1 truncate">
                            <span className="text-slate-500 font-semibold">Cama:</span>{' '}
                            <strong>{paciente.cama}</strong>
                        </div>
                        <div className="col-span-1 truncate">
                            <span className="text-slate-500 font-semibold">Peso:</span>{' '}
                            {pesoPaciente && <strong>{pesoPaciente}</strong>}
                        </div>
                        <div className="col-span-3 truncate">
                            <span className="text-slate-500 font-semibold">Diagnósticos:</span>{' '}
                            {diagnosticosPaciente && <strong>{diagnosticosPaciente}</strong>}
                        </div>
                    </div>
                </section>
            )}

            {/* 3. CUERPO SEGÚN PESTAÑA ACTIVA */}
            {modo === 'plan2' ? (
                <VistaPlan2
                    medicamentos={medicamentos}
                    interconsultas={interconsultasEfectivas}
                    examenes={examenesEfectivos}
                    tarjetas={tarjetas}
                />
            ) : modo === 'tarjetas' ? (
                <VistaTarjetasMedicamentos
                    tarjetas={tarjetas}
                    medicamentos={medicamentos}
                    interconsultas={interconsultasEfectivas}
                    examenes={examenesEfectivos}
                    fechaPlan={fechaPlan}
                />
            ) : sinDatosPlan ? (
                <div className="border border-slate-300 rounded-md p-6 text-center text-[11.5px] text-slate-500">
                    No hay información diligenciada en el Plan de cuidados para este día.
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-3.5 items-start">
                    <div className="space-y-3">
                        {datosPlan.mostrarBloque1 && (
                            <article className="border border-slate-300 rounded-md overflow-hidden break-inside-avoid">
                                <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 tracking-wide">
                                    1. DOMINIOS NANDA, RIESGOS Y COMENTARIOS
                                </div>
                                <table className="w-full text-[10.5px] border-collapse">
                                    <tbody className="divide-y divide-slate-200">
                                    {datosPlan.domTxt && (
                                        <tr>
                                            <td className="w-[28%] bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                DOMINIOS NANDA
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.domTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.riesgoClinTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                RIESGOS CLÍNICOS
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.riesgoClinTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {(datosPlan.pielTxt || datosPlan.fechaPielTxt) && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                LESIONES DE PIEL
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.pielTxt && <strong>{datosPlan.pielTxt}</strong>}
                                                {datosPlan.pielTxt && datosPlan.fechaPielTxt && (
                                                    <span className="mx-1 text-slate-400">|</span>
                                                )}
                                                {datosPlan.fechaPielTxt && (
                                                    <>
                                                        <span className="font-semibold">Fecha próxima revisión: </span>
                                                        <span>{datosPlan.fechaPielTxt}</span>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.riesgoIndTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                RIESGOS INDIVIDUALES / POBLACIONALES
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.riesgoIndTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.comTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                COMENTARIOS
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.comTxt}
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </article>
                        )}

                        {datosPlan.mostrarBloque2 && (
                            <article className="border border-slate-300 rounded-md overflow-hidden break-inside-avoid">
                                <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 tracking-wide">
                                    2. DIETAS, FRECUENCIA, TERAPIA Y VIGILANCIA
                                </div>
                                <table className="w-full text-[10.5px] border-collapse">
                                    <tbody className="divide-y divide-slate-200">
                                    {(datosPlan.dietaIndTxt || datosPlan.tagsDieta.length > 0) && (
                                        <tr>
                                            <td className="w-[28%] bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                DIETA INDICADA
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800">
                                                {datosPlan.dietaIndTxt && (
                                                    <span className="font-semibold mr-1.5">{datosPlan.dietaIndTxt}</span>
                                                )}
                                                {datosPlan.tagsDieta.map((tag, i) => (
                                                    <BadgeImpresion key={`dieta-${i}`}>{tag}</BadgeImpresion>
                                                ))}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.tipoDietaTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                TIPO NUTRICIÓN
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.tipoDietaTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.freqTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                FRECUENCIA Y MONITOREO
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.freqTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.oxiTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                OXIGENOTERAPIA
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800">{datosPlan.oxiTxt}</td>
                                        </tr>
                                    )}
                                    {(datosPlan.vigTxt || datosPlan.alertasVigilancia.length > 0) && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                VIGILANCIA CLÍNICA / ELIMINACIÓN
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.vigTxt && <span className="mr-1">{datosPlan.vigTxt}</span>}
                                                {datosPlan.alertasVigilancia.map((alerta, i) => (
                                                    <BadgeImpresion key={`alerta-${i}`}>{alerta}</BadgeImpresion>
                                                ))}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.terapias.length > 0 && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                TERAPIA
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800">
                                                {datosPlan.terapias.map((ter, i) => (
                                                    <BadgeImpresion key={`ter-${i}`}>{ter}</BadgeImpresion>
                                                ))}
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </article>
                        )}
                    </div>

                    <div className="space-y-3">
                        {datosPlan.mostrarBloque3 && (
                            <article className="border border-slate-300 rounded-md overflow-hidden break-inside-avoid">
                                <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 tracking-wide">
                                    3. SEGURIDAD, MOVILIZACIÓN Y AISLAMIENTO
                                </div>
                                <table className="w-full text-[10.5px] border-collapse">
                                    <tbody className="divide-y divide-slate-200">
                                    {datosPlan.seguridadTags.length > 0 && (
                                        <tr>
                                            <td className="w-[28%] bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                SEGURIDAD / SUJECIÓN
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800">
                                                {datosPlan.seguridadTags.map((seg, i) => (
                                                    <BadgeImpresion key={`seg-${i}`}>{seg}</BadgeImpresion>
                                                ))}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.movilizacionTags.length > 0 && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                MOVILIZACIÓN / EJERCICIOS
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800">
                                                {datosPlan.movilizacionTags.map((mov, i) => (
                                                    <BadgeImpresion key={`mov-${i}`}>{mov}</BadgeImpresion>
                                                ))}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.liqTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                CONTROL DE LÍQUIDOS
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.liqTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.aislTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                AISLAMIENTO / GERMEN
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.aislTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.herTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                HERIDA / CURACIÓN
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.herTxt}
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </article>
                        )}

                        {datosPlan.mostrarBloque4 && (
                            <article className="border border-slate-300 rounded-md overflow-hidden break-inside-avoid">
                                <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 tracking-wide">
                                    4. CUIDADOS, SONDAS Y CURACIONES
                                </div>
                                <table className="w-full text-[10.5px] border-collapse">
                                    <tbody className="divide-y divide-slate-200">
                                    {datosPlan.sondasTxt && (
                                        <tr>
                                            <td className="w-[28%] bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                CUIDADO SONDA
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.sondasTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.sondaVesTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                CUIDADO SONDA VESICAL
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.sondaVesTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.drenesTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                CUIDADOS DREN
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.drenesTxt}
                                            </td>
                                        </tr>
                                    )}
                                    {datosPlan.accesosTxt && (
                                        <tr>
                                            <td className="bg-slate-50/80 font-bold text-[#0F3D73] uppercase px-2.5 py-2 align-top border-r border-slate-200">
                                                ACCESOS VENOSOS
                                            </td>
                                            <td className="px-2.5 py-2 text-slate-800 leading-snug">
                                                {datosPlan.accesosTxt}
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </article>
                        )}
                    </div>
                </div>
            )}

            {/* 4. ANEXO OPCIONAL (SOLO EN MODO PLAN SI SE SOLICITA EXPLÍCITAMENTE) */}
            {mostrarAnexo && (
                <section className="mt-4 pt-3 border-t border-slate-300 space-y-3 break-before-page">
                    <div className="bg-[#0F3D73] text-white font-bold text-[11.5px] uppercase px-3 py-1.5 rounded-sm tracking-wide">
                        5. MEDICAMENTOS ACTIVOS, INTERCONSULTAS Y LABORATORIOS
                    </div>

                    <div className="grid grid-cols-12 gap-3">
                        <div className="col-span-7 border border-slate-300 rounded-md overflow-hidden">
                            <table className="w-full text-[10px] border-collapse">
                                <thead className="bg-slate-100 text-slate-700 uppercase">
                                <tr>
                                    <th className="px-2 py-1 text-left">Fecha</th>
                                    <th className="px-2 py-1 text-left">Medicamentos</th>
                                    <th className="px-2 py-1 text-left">MG/GR</th>
                                    <th className="px-2 py-1 text-left">Dosis</th>
                                    <th className="px-2 py-1 text-left">Vía</th>
                                    <th className="px-2 py-1 text-left">Hora</th>
                                    <th className="px-2 py-1 text-left">Suspendido</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                {medicamentosActivos.length > 0 ? (
                                    medicamentosActivos.map((med, i) => {
                                        const rowId = String(med.id ?? `med-row-${i}`);
                                        const meta = tarjetas?.[rowId] ?? {};
                                        return (
                                            <tr key={rowId}>
                                                <td className="px-2 py-1">{med.fecha || '—'}</td>
                                                <td className="px-2 py-1 font-bold uppercase">{med.nombre}</td>
                                                <td className="px-2 py-1">{med.concentracion || '—'}</td>
                                                <td className="px-2 py-1">{med.dosis || '—'}</td>
                                                <td className="px-2 py-1">{med.via || 'V.O'}</td>
                                                <td className="px-2 py-1">{med.hora || '—'}</td>
                                                <td className="px-2 py-1">
                                                    {[meta.horaM, meta.horaT, meta.horaN].filter(Boolean).join('/') || '—'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-2 py-2 text-center text-slate-400">
                                            Sin medicamentos activos.
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>

                        <div className="col-span-5 space-y-2.5">
                            <div className="border border-slate-300 rounded-md overflow-hidden">
                                <table className="w-full text-[10px] border-collapse">
                                    <thead className="bg-slate-100 text-slate-700 uppercase">
                                    <tr>
                                        <th className="px-2 py-1 text-left">Interconsulta</th>
                                        <th className="px-2 py-1 text-left">Estado</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                    {interconsultasAnexo.length > 0 ? (
                                        interconsultasAnexo.map((inter, i) => (
                                            <tr key={inter.id ?? i}>
                                                <td className="px-2 py-1 uppercase">{inter.especialidad || '—'}</td>
                                                <td className="px-2 py-1">{inter.estado || 'PENDIENTE'}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={2} className="px-2 py-2 text-center text-slate-400">
                                                Sin interconsultas.
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="border border-slate-300 rounded-md overflow-hidden">
                                <table className="w-full text-[10px] border-collapse">
                                    <thead className="bg-slate-100 text-slate-700 uppercase">
                                    <tr>
                                        <th className="px-2 py-1 text-left">Laboratorios / RX / Procedimientos</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                    {examenesAnexo.length > 0 ? (
                                        examenesAnexo.map((ex, i) => (
                                            <tr key={ex.id ?? i}>
                                                <td className="px-2 py-1 uppercase">{ex.descripcion || '—'}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={2} className="px-2 py-2 text-center text-slate-400">
                                                Sin exámenes registrados.
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );

    if (soloHoja) {
        return hojaContenido;
    }

    return (
        <div
            className="fixed inset-0 z-50 bg-slate-100/95 overflow-y-auto p-4 print:static print:inset-auto print:overflow-visible print:bg-white print:p-0"
            style={{ fontFamily: "'Segoe UI', Arial, sans-serif", color: '#1e293b' }}
        >
            <div className="no-print max-w-[1150px] mx-auto mb-3 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-600">
                    Plan del día: <strong className="text-slate-900">{fechaPlan || '—'}</strong>
                </span>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => handleImprimirEnPestana({ cerrarDespues: false, autoPrint: false })}
                        className="px-5 py-2 bg-[#0F3D73] hover:bg-blue-800 text-white text-xs font-semibold rounded-lg shadow cursor-pointer"
                    >
                        Imprimir / Guardar PDF
                    </button>
                    <button
                        type="button"
                        onClick={() => onCerrar?.()}
                        className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                        Cerrar vista previa
                    </button>
                </div>
            </div>

            {hojaContenido}
        </div>
    );
}