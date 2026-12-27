import { useEffect, useMemo, useRef, useState } from 'react';

const OPCIONES_POSICION = [
    'Semifowler (30° - 45°)',
    'Fowler (45° - 60°)',
    'Decúbito supino',
    'Decúbito lateral (Der/Izq)',
    'Trendelenburg',
];

const OPCIONES_TPN = [
    'Nutrición Parenteral Central',
    'Nutrición Parenteral Periférica',
];

const ALERTAS_TURNO = ['Dolor', 'Sangrado', 'Signos de infección'];
const ALERTAS_ELIMINACION = [
    { value: 'Eliminación Vesical', label: 'Vesical' },
    { value: 'Eliminación Intestinal', label: 'Intestinal' },
];

const TERAPIAS = [
    { value: 'Terapia Física', label: 'Física' },
    { value: 'Terapia Respiratoria', label: 'Respiratoria' },
    { value: 'Fonoaudiología', label: 'Fonoaudiología' },
];

function normalizarLista(valor) {
    if (Array.isArray(valor)) {
        return valor.map((v) => String(v ?? '').trim()).filter(Boolean);
    }
    if (typeof valor === 'string' && valor.trim()) {
        return valor
            .split(/[,;\n]+/)
            .map((v) => v.trim())
            .filter(Boolean);
    }
    return [];
}

function construirPayloadDietas(estado) {
    const dietaTxt = String(estado.dietaIndicada ?? '').trim();
    const tagsDietaLimpias = normalizarLista(estado.tagsDieta);
    const posTxt = String(estado.posicionPaciente ?? '').trim();

    const nombreNE = String(estado.nombreDietaNE ?? '').trim();
    const volNE = String(estado.volumenNE ?? '').trim();
    const goteoNE = String(estado.goteoNE ?? '').trim();
    const diasNE = String(estado.diasNE ?? '').trim();

    const nombreTPN = String(estado.tpnNombreDieta ?? '').trim();
    const volTPN = String(estado.tpnVolumenMl ?? '').trim();
    const goteoTPN = String(estado.tpnGoteoCcHora ?? '').trim();
    const diasTPN = String(estado.tpnNumDias ?? '').trim();
    const fechaTPN = String(estado.tpnFechaInicio ?? '').trim();

    const freqSignos = String(estado.frecuenciaSignos ?? '').trim();
    const tipoCurva = String(estado.tipoCurva ?? 'T').trim() || 'T';
    const curvaTemp = String(estado.curvaTemperatura ?? '').trim();
    const freqGlasgow = String(estado.frecuenciaGlasgow ?? '').trim();

    const oxiTxt = estado.tieneOxigenoterapia ? String(estado.oxigenoterapia ?? '').trim() : '';
    const vigTxt = String(estado.vigilanciaClinica ?? '').trim();
    const alertasLimpias = normalizarLista(estado.alertasVigilancia);
    const terapiasLimpias = normalizarLista(estado.terapias);

    const partesNutricion = [];
    if (estado.tieneNE) {
        const detNE = [
            nombreNE || 'NE',
            volNE ? `${volNE} mL` : '',
            goteoNE ? `${goteoNE} cc/h` : '',
            diasNE ? `${diasNE} d` : '',
        ]
            .filter(Boolean)
            .join(' · ');
        partesNutricion.push(detNE);
    }
    if (estado.tpnActiva) {
        const detTPN = [
            nombreTPN || 'TPN',
            volTPN ? `${volTPN} mL` : '',
            goteoTPN ? `${goteoTPN} cc/h` : '',
            diasTPN ? `${diasTPN} d` : '',
        ]
            .filter(Boolean)
            .join(' · ');
        partesNutricion.push(detTPN);
    }
    if (posTxt) {
        partesNutricion.push(`Posición: ${posTxt}`);
    }

    const partesFreq = [
        freqSignos ? `SV c/${freqSignos}h` : '',
        curvaTemp ? `Curva ${tipoCurva} c/${curvaTemp}h` : '',
        freqGlasgow ? `Glasgow c/${freqGlasgow}h` : '',
    ].filter(Boolean);

    const partesBadge = [];
    if (dietaTxt) {
        partesBadge.push(dietaTxt);
    } else {
        if (estado.tieneNE) partesBadge.push('Nutrición Enteral');
        if (estado.tpnActiva) partesBadge.push('TPN');
    }
    if (terapiasLimpias.length > 0) {
        partesBadge.push(terapiasLimpias.join(', '));
    }
    if (freqSignos) {
        partesBadge.push(`Signos vitales cada ${freqSignos}h`);
    }

    const datos = {
        dietaIndicada: dietaTxt,
        tagsDieta: tagsDietaLimpias,
        posicionPaciente: posTxt,
        tieneNE: Boolean(estado.tieneNE),
        nombreDietaNE: nombreNE,
        volumenNE: volNE,
        goteoNE: goteoNE,
        diasNE: diasNE,
        tpnActiva: Boolean(estado.tpnActiva),
        tpnNombreDieta: nombreTPN,
        tpnVolumenMl: volTPN,
        tpnGoteoCcHora: goteoTPN,
        tpnNumDias: diasTPN !== '' ? Number(diasTPN) : 1,
        tpnFechaInicio: fechaTPN,
        tipoDietaTexto: partesNutricion.join(' | '),
        frecuenciaSignos: freqSignos,
        tipoCurva,
        curvaTemperatura: curvaTemp,
        frecuenciaGlasgow: freqGlasgow,
        frecuenciaTexto: partesFreq.join(' · '),
        tieneOxigenoterapia: Boolean(estado.tieneOxigenoterapia),
        oxigenoterapia: oxiTxt,
        vigilanciaClinica: vigTxt,
        vigilanciaTexto: vigTxt,
        alertasVigilancia: alertasLimpias,
        terapias: terapiasLimpias,
    };

    return { badge: partesBadge, datos };
}

export default function ModuloDietas({
                                         clavePacienteFecha = '',
                                         planInicial = null,
                                         onCambioBadge,
                                         onCambioDatos,
                                         onGuardar,
                                     }) {
    const nombreDietaNERef = useRef(null);
    const nombreDietaTPNRef = useRef(null);
    const soporteOxigenoRef = useRef(null);

    const onCambioBadgeRef = useRef(onCambioBadge);
    const onCambioDatosRef = useRef(onCambioDatos);
    onCambioBadgeRef.current = onCambioBadge;
    onCambioDatosRef.current = onCambioDatos;

    const planInicialRef = useRef(planInicial);
    planInicialRef.current = planInicial;

    // Dieta general y posición
    const [dietaIndicada, setDietaIndicada] = useState(planInicial?.dietaIndicada ?? '');
    const [tagsDieta, setTagsDieta] = useState(() => normalizarLista(planInicial?.tagsDieta));
    const [posicionPaciente, setPosicionPaciente] = useState(planInicial?.posicionPaciente ?? '');

    // Nutrición Enteral (NE)
    const [tieneNE, setTieneNE] = useState(Boolean(planInicial?.tieneNE));
    const [nombreDietaNE, setNombreDietaNE] = useState(planInicial?.nombreDietaNE ?? '');
    const [volumenNE, setVolumenNE] = useState(planInicial?.volumenNE ?? '');
    const [goteoNE, setGoteoNE] = useState(planInicial?.goteoNE ?? '');
    const [diasNE, setDiasNE] = useState(planInicial?.diasNE ?? '');

    // Nutrición Parenteral (TPN)
    const [tpnActiva, setTpnActiva] = useState(Boolean(planInicial?.tpnActiva));
    const [tpnNombreDieta, setTpnNombreDieta] = useState(planInicial?.tpnNombreDieta ?? '');
    const [tpnVolumenMl, setTpnVolumenMl] = useState(planInicial?.tpnVolumenMl ?? '');
    const [tpnGoteoCcHora, setTpnGoteoCcHora] = useState(planInicial?.tpnGoteoCcHora ?? '');
    const [tpnNumDias, setTpnNumDias] = useState(
        planInicial?.tpnNumDias != null && Number(planInicial.tpnNumDias) >= 1
            ? Number(planInicial.tpnNumDias)
            : 1
    );
    const [tpnFechaInicio, setTpnFechaInicio] = useState(planInicial?.tpnFechaInicio ?? '');

    // Frecuencia y monitoreo
    const [frecuenciaSignos, setFrecuenciaSignos] = useState(planInicial?.frecuenciaSignos ?? '');
    const [tipoCurva, setTipoCurva] = useState(planInicial?.tipoCurva ?? 'T');
    const [curvaTemperatura, setCurvaTemperatura] = useState(planInicial?.curvaTemperatura ?? '');
    const [frecuenciaGlasgow, setFrecuenciaGlasgow] = useState(planInicial?.frecuenciaGlasgow ?? '');

    // Oxigenoterapia
    const [tieneOxigenoterapia, setTieneOxigenoterapia] = useState(
        Boolean(planInicial?.tieneOxigenoterapia)
    );
    const [oxigenoterapia, setOxigenoterapia] = useState(planInicial?.oxigenoterapia ?? '');

    // Vigilancia clínica, eliminación y terapia
    const [vigilanciaClinica, setVigilanciaClinica] = useState(
        planInicial?.vigilanciaClinica ?? planInicial?.vigilanciaTexto ?? ''
    );
    const [alertasVigilancia, setAlertasVigilancia] = useState(() =>
        normalizarLista(planInicial?.alertasVigilancia)
    );
    const [terapias, setTerapias] = useState(() => normalizarLista(planInicial?.terapias));

    const firmaBadgeRef = useRef('');
    const firmaDatosRef = useRef('');

    // Hidratación SOLO cuando cambia clavePacienteFecha (nunca por re-render de planInicial)
    const ultimaClaveRef = useRef(null);
    useEffect(() => {
        const claveActual = clavePacienteFecha || '__default__';
        if (ultimaClaveRef.current === claveActual) return;
        ultimaClaveRef.current = claveActual;

        const base =
            planInicialRef.current && typeof planInicialRef.current === 'object'
                ? planInicialRef.current
                : {};

        setDietaIndicada(String(base.dietaIndicada ?? base.dieta ?? ''));
        setTagsDieta(normalizarLista(base.tagsDieta ?? base.dietas));
        setPosicionPaciente(String(base.posicionPaciente ?? ''));

        setTieneNE(Boolean(base.tieneNE));
        setNombreDietaNE(String(base.nombreDietaNE ?? ''));
        setVolumenNE(String(base.volumenNE ?? ''));
        setGoteoNE(String(base.goteoNE ?? ''));
        setDiasNE(String(base.diasNE ?? ''));

        setTpnActiva(Boolean(base.tpnActiva));
        setTpnNombreDieta(String(base.tpnNombreDieta ?? ''));
        setTpnVolumenMl(String(base.tpnVolumenMl ?? ''));
        setTpnGoteoCcHora(String(base.tpnGoteoCcHora ?? ''));
        setTpnNumDias(
            base.tpnNumDias != null && Number(base.tpnNumDias) >= 1 ? Number(base.tpnNumDias) : 1
        );
        setTpnFechaInicio(String(base.tpnFechaInicio ?? ''));

        setFrecuenciaSignos(String(base.frecuenciaSignos ?? ''));
        setTipoCurva(String(base.tipoCurva ?? 'T') || 'T');
        setCurvaTemperatura(String(base.curvaTemperatura ?? ''));
        setFrecuenciaGlasgow(String(base.frecuenciaGlasgow ?? ''));

        const oxiBase = String(base.oxigenoterapia ?? '');
        setTieneOxigenoterapia(
            typeof base.tieneOxigenoterapia === 'boolean'
                ? base.tieneOxigenoterapia
                : Boolean(oxiBase.trim())
        );
        setOxigenoterapia(oxiBase);

        setVigilanciaClinica(String(base.vigilanciaClinica ?? base.vigilanciaTexto ?? ''));
        setAlertasVigilancia(normalizarLista(base.alertasVigilancia ?? base.alertas));
        setTerapias(normalizarLista(base.terapias));

        firmaBadgeRef.current = '';
        firmaDatosRef.current = '';
    }, [clavePacienteFecha]);

    const payloadActual = useMemo(
        () =>
            construirPayloadDietas({
                dietaIndicada,
                tagsDieta,
                posicionPaciente,
                tieneNE,
                nombreDietaNE,
                volumenNE,
                goteoNE,
                diasNE,
                tpnActiva,
                tpnNombreDieta,
                tpnVolumenMl,
                tpnGoteoCcHora,
                tpnNumDias,
                tpnFechaInicio,
                frecuenciaSignos,
                tipoCurva,
                curvaTemperatura,
                frecuenciaGlasgow,
                tieneOxigenoterapia,
                oxigenoterapia,
                vigilanciaClinica,
                alertasVigilancia,
                terapias,
            }),
        [
            dietaIndicada,
            tagsDieta,
            posicionPaciente,
            tieneNE,
            nombreDietaNE,
            volumenNE,
            goteoNE,
            diasNE,
            tpnActiva,
            tpnNombreDieta,
            tpnVolumenMl,
            tpnGoteoCcHora,
            tpnNumDias,
            tpnFechaInicio,
            frecuenciaSignos,
            tipoCurva,
            curvaTemperatura,
            frecuenciaGlasgow,
            tieneOxigenoterapia,
            oxigenoterapia,
            vigilanciaClinica,
            alertasVigilancia,
            terapias,
        ]
    );

    // Sincronizar badge y snapshot solo cuando cambie realmente el contenido
    useEffect(() => {
        const firmaBadge = JSON.stringify(payloadActual.badge);
        if (firmaBadge !== firmaBadgeRef.current) {
            firmaBadgeRef.current = firmaBadge;
            onCambioBadgeRef.current?.(payloadActual.badge);
        }

        const firmaDatos = JSON.stringify(payloadActual.datos);
        if (firmaDatos !== firmaDatosRef.current) {
            firmaDatosRef.current = firmaDatos;
            onCambioDatosRef.current?.(payloadActual.datos);
        }
    }, [payloadActual]);

    function toggleItemLista(setter, valor) {
        setter((prev) =>
            prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
        );
    }

    function handleToggleNE(checked) {
        setTieneNE(checked);
        if (!checked) {
            setNombreDietaNE('');
            setVolumenNE('');
            setGoteoNE('');
            setDiasNE('');
        } else {
            setTimeout(() => nombreDietaNERef.current?.focus(), 0);
        }
    }

    function handleToggleTPN(checked) {
        setTpnActiva(checked);
        if (!checked) {
            setTpnNombreDieta('');
            setTpnVolumenMl('');
            setTpnGoteoCcHora('');
            setTpnNumDias(1);
        } else {
            setTimeout(() => nombreDietaTPNRef.current?.focus(), 0);
        }
    }

    function handleToggleOxigeno(checked) {
        setTieneOxigenoterapia(checked);
        if (!checked) {
            setOxigenoterapia('');
        } else {
            setTimeout(() => soporteOxigenoRef.current?.focus(), 0);
        }
    }

    function handleGuardarClick(e) {
        const formEl = e.currentTarget.closest('form');
        const formData = formEl ? new FormData(formEl) : new FormData();
        onGuardar?.(formData, payloadActual.datos);
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* ===================================================================== */}
            {/* COLUMNA IZQUIERDA (7 cols): Dieta, Frecuencia/Monitoreo y Oxígeno     */}
            {/* ===================================================================== */}
            <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl pt-3 pb-5 pl-5 pr-5 shadow-2xs flex flex-col gap-2">
                {/* 1. SECCIÓN DIETA */}
                <div>
                    <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mb-1">Dieta</h3>

                    {/* Fila superior: Escribir dieta + Dejar cena | Asistida */}
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                        <input
                            type="text"
                            id="dietaIndicada"
                            name="dietaIndicada"
                            value={dietaIndicada}
                            onChange={(e) => setDietaIndicada(e.target.value)}
                            placeholder="Escribir dieta indicada"
                            className="flex-1 min-w-[160px] px-3 py-1.5 text-xs bg-slate-50/70 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                        />

                        <label className="flex items-center gap-2 text-xs text-slate-900 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                name="tagsDieta"
                                value="Dejar cena"
                                checked={tagsDieta.includes('Dejar cena')}
                                onChange={() => toggleItemLista(setTagsDieta, 'Dejar cena')}
                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            <span>Dejar cena</span>
                        </label>

                        <span className="h-4 w-px bg-slate-200 hidden sm:inline-block" />

                        <label className="flex items-center gap-2 text-xs text-slate-900 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                name="tagsDieta"
                                value="Asistida"
                                checked={tagsDieta.includes('Asistida')}
                                onChange={() => toggleItemLista(setTagsDieta, 'Asistida')}
                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            <span>Asistida</span>
                        </label>
                    </div>

                    {/* Tarjetas de Nutrición Enteral (NE) y Parenteral (TPN) */}
                    <div className="space-y-2.5">
                        <div className="w-full overflow-x-auto">
                            <div className="min-w-[680px]">
                                {/* 1. ENCABEZADO ÚNICO SUPERIOR */}
                                <div className="grid grid-cols-12 gap-3 px-4 mb-1 mt-1">
                                    <div className="col-span-2 block text-[10.5px] text-slate-500">Tipo Nutrición</div>
                                    <div className="col-span-4 text-center block text-[10.5px] text-slate-500">
                                        Nombre Dieta
                                    </div>
                                    <div className="col-span-2 text-center block text-[10.5px] text-slate-500">
                                        Volumen (ML)
                                    </div>
                                    <div className="col-span-2 text-center block text-[10.5px] text-slate-500">
                                        Goteo (CC/H)
                                    </div>
                                    <div className="col-span-2 text-center block text-[10.5px] text-slate-500">
                                        N.º Días
                                    </div>
                                </div>

                                {/* 2. FILAS DE DATOS (NE Y TPN) */}
                                <div className="space-y-2.5">
                                    {/* FILA 1: NE */}
                                    <div className="grid grid-cols-12 gap-3 items-center bg-white border border-slate-200/60 rounded-lg px-4 py-2 ">
                                        <div className="col-span-2">
                                            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    id="chkNE"
                                                    name="tieneNE"
                                                    value="true"
                                                    checked={tieneNE}
                                                    onChange={(e) => handleToggleNE(e.target.checked)}
                                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                />
                                                <span>NE</span>
                                            </label>
                                        </div>

                                        <div className="col-span-4">
                                            <input
                                                ref={nombreDietaNERef}
                                                type="text"
                                                id="nombreDietaNE"
                                                name="nombreDietaNE"
                                                placeholder="Ej: Nutricion pulmonar"
                                                disabled={!tieneNE}
                                                value={nombreDietaNE}
                                                onChange={(e) => setNombreDietaNE(e.target.value)}
                                                className="campo-ne w-full px-3 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 transition"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <input
                                                type="number"
                                                id="volumenNE"
                                                name="volumenNE"
                                                placeholder="Ej: 500"
                                                disabled={!tieneNE}
                                                value={volumenNE}
                                                onChange={(e) => setVolumenNE(e.target.value)}
                                                className="campo-ne w-full px-2.5 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 transition"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <input
                                                type="number"
                                                id="goteoNE"
                                                name="goteoNE"
                                                placeholder="Ej: 60"
                                                disabled={!tieneNE}
                                                value={goteoNE}
                                                onChange={(e) => setGoteoNE(e.target.value)}
                                                className="campo-ne w-full px-2.5 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 transition"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <input
                                                type="number"
                                                id="diasNE"
                                                name="diasNE"
                                                min={1}
                                                placeholder="1"
                                                disabled={!tieneNE}
                                                value={diasNE}
                                                onChange={(e) => setDiasNE(e.target.value)}
                                                className="campo-ne w-full px-2.5 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 transition"
                                            />
                                        </div>
                                    </div>

                                    {/* FILA 2: TPN */}
                                    <div className="grid grid-cols-12 gap-3 items-center bg-white border border-slate-200/60 rounded-lg px-4 py-2">
                                        <div className="col-span-2">
                                            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    id="chkTPN"
                                                    name="tpnActiva"
                                                    value="true"
                                                    checked={tpnActiva}
                                                    onChange={(e) => handleToggleTPN(e.target.checked)}
                                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                />
                                                <span>TPN</span>
                                            </label>
                                        </div>

                                        <div className="col-span-4 relative">
                                            <select
                                                ref={nombreDietaTPNRef}
                                                id="nombreDietaTPN"
                                                name="tpnNombreDieta"
                                                disabled={!tpnActiva}
                                                value={tpnNombreDieta}
                                                onChange={(e) => setTpnNombreDieta(e.target.value)}
                                                className={`campo-tpn w-full appearance-none pl-3 pr-8 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-60 focus:outline-none focus:border-blue-500 transition cursor-pointer ${
                                                    tpnNombreDieta ? 'text-slate-700 font-medium' : 'text-slate-400'
                                                }`}
                                            >
                                                <option value="">Seleccionar dieta</option>
                                                {OPCIONES_TPN.map((opcion) => (
                                                    <option key={opcion} value={opcion}>
                                                        {opcion}
                                                    </option>
                                                ))}
                                            </select>
                                            <svg
                                                className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>

                                        <div className="col-span-2">
                                            <input
                                                type="number"
                                                id="volumenTPN"
                                                name="tpnVolumenMl"
                                                disabled={!tpnActiva}
                                                min={0}
                                                placeholder="Ej: 1500"
                                                value={tpnVolumenMl}
                                                onChange={(e) => setTpnVolumenMl(e.target.value)}
                                                className="campo-tpn w-full px-2.5 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 transition"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <input
                                                type="number"
                                                id="goteoTPN"
                                                name="tpnGoteoCcHora"
                                                disabled={!tpnActiva}
                                                min={0}
                                                placeholder="Ej: 62"
                                                value={tpnGoteoCcHora}
                                                onChange={(e) => setTpnGoteoCcHora(e.target.value)}
                                                className="campo-tpn w-full px-2.5 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 transition"
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <input
                                                type="number"
                                                id="diasTPN"
                                                name="tpnNumDias"
                                                disabled={!tpnActiva}
                                                min={1}
                                                placeholder="1"
                                                value={tpnNumDias}
                                                onChange={(e) => setTpnNumDias(e.target.value)}
                                                className="campo-tpn w-full px-2.5 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 transition"
                                            />
                                        </div>

                                        <input type="hidden" name="tpnFechaInicio" value={tpnFechaInicio} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Posición */}
                    <div>
                        <label
                            htmlFor="posicionPaciente"
                            className="block text-[10.5px] text-slate-500 mb-1.5 mt-2"
                        >
                            Posición
                        </label>
                        <div className="relative">
                            <select
                                id="posicionPaciente"
                                name="posicionPaciente"
                                value={posicionPaciente}
                                onChange={(e) => setPosicionPaciente(e.target.value)}
                                className="w-full appearance-none px-2.5 py-1.5 pr-6 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition cursor-pointer"
                            >
                                <option value="">Seleccionar posición</option>
                                {OPCIONES_POSICION.map((pos) => (
                                    <option key={pos} value={pos}>
                                        {pos}
                                    </option>
                                ))}
                            </select>
                            <svg
                                className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* 2. SECCIÓN FRECUENCIA Y MONITOREO */}
                <div>
                    <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mb-2 pt-1">
                        Frecuencia y monitoreo
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 items-end">
                        <div className="sm:border-r sm:border-slate-200/80 sm:pr-3">
                            <label
                                htmlFor="frecuenciaSignos"
                                className="block text-[10.5px] text-slate-500 mb-1.5"
                            >
                                Signos vitales cada (h)
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    id="frecuenciaSignos"
                                    name="frecuenciaSignos"
                                    value={frecuenciaSignos}
                                    onChange={(e) => setFrecuenciaSignos(e.target.value)}
                                    placeholder="Ej: 4"
                                    className="w-full px-2.5 py-1.5 pr-6 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                />
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 pointer-events-none">
                                    h
                                </span>
                            </div>
                        </div>

                        <div className="sm:border-r sm:border-slate-200/80 sm:pr-3">
                            <div className="flex items-center gap-1 mb-1.5 text-[10.5px] text-slate-500">
                                <label htmlFor="tipoCurva" className="sr-only">
                                    Tipo de curva
                                </label>
                                <span>Curva de</span>
                                <select
                                    id="tipoCurva"
                                    name="tipoCurva"
                                    value={tipoCurva}
                                    onChange={(e) => setTipoCurva(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded-md text-[10px] font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                                >
                                    <option value="T">Tº</option>
                                    <option value="FC">FC</option>
                                    <option value="TA">TA</option>
                                    <option value="FR">FR</option>
                                </select>
                                <span>cada (h)</span>
                            </div>
                            <div className="relative">
                                <input
                                    type="number"
                                    id="curvaTemperatura"
                                    name="curvaTemperatura"
                                    value={curvaTemperatura}
                                    onChange={(e) => setCurvaTemperatura(e.target.value)}
                                    placeholder="Ej: 6"
                                    className="w-full px-2.5 py-1.5 pr-6 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                />
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 pointer-events-none">
                                    h
                                </span>
                            </div>
                        </div>

                        <div className="sm:border-slate-200/80 sm:pr-3">
                            <label
                                htmlFor="frecuenciaGlasgow"
                                className="block text-[10.5px] text-slate-500 mb-1.5"
                            >
                                Glasgow cada (h)
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    id="frecuenciaGlasgow"
                                    name="frecuenciaGlasgow"
                                    value={frecuenciaGlasgow}
                                    onChange={(e) => setFrecuenciaGlasgow(e.target.value)}
                                    placeholder="Ej: 6"
                                    className="w-full px-2.5 py-1.5 pr-6 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                />
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 pointer-events-none">
                                    h
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================================================================== */}
            {/* COLUMNA DERECHA (5 cols): Vigilancia clínica, Eliminación y Terapia   */}
            {/* ===================================================================== */}
            <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col gap-1">
                {/* 3. SECCIÓN SOPORTE DE OXIGENOTERAPIA */}
                <div>
                    <div className="flex items-center justify-between mb-2 -mt-1">
                        <label
                            htmlFor="soporteOxigeno"
                            className="uppercase text-sm font-extrabold text-blue-900/90"
                        >
                            Oxigenoterapia
                        </label>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                id="switchOxigeno"
                                name="tieneOxigenoterapia"
                                value="true"
                                checked={tieneOxigenoterapia}
                                onChange={(e) => handleToggleOxigeno(e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-lg peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                        </label>
                    </div>
                    <input
                        ref={soporteOxigenoRef}
                        type="text"
                        id="soporteOxigeno"
                        name="oxigenoterapia"
                        disabled={!tieneOxigenoterapia}
                        value={oxigenoterapia}
                        onChange={(e) => setOxigenoterapia(e.target.value)}
                        placeholder="Escribir soporte oxígeno (Ej: Cánula nasal a 2 L/min)"
                        className="w-full px-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200/80 rounded-lg text-slate-700 placeholder-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                    />
                </div>

                {/* 1. SECCIÓN VIGILANCIA CLÍNICA Y ELIMINACIÓN */}
                <div>
                    <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mb-2 mt-2">
                        Vigilancia clínica y eliminación
                    </h3>

                    <div className="mb-2">
                        <label htmlFor="vigilarZona" className="block text-xs text-slate-500 mb-2">
                            Vigilar dolor, llenado capilar, edema, sensibilidad de:
                        </label>
                        <input
                            type="text"
                            id="vigilarZona"
                            name="vigilanciaClinica"
                            value={vigilanciaClinica}
                            onChange={(e) => setVigilanciaClinica(e.target.value)}
                            placeholder="Escribir"
                            className="w-full px-3.5 py-1.5 text-xs bg-slate-50/70 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                        />
                    </div>

                    <div className="mb-2">
                        <span className="block text-xs text-slate-500 mb-2">
                            Vigilar e informar evolución (cada turno)
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {ALERTAS_TURNO.map((alerta) => (
                                <label key={alerta} className="cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        name="alertasVigilancia"
                                        value={alerta}
                                        checked={alertasVigilancia.includes(alerta)}
                                        onChange={() => toggleItemLista(setAlertasVigilancia, alerta)}
                                        className="peer sr-only"
                                    />
                                    <div className="w-full py-2 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                        {alerta}
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="-mb-2">
                        <span className="block text-xs text-slate-500 mb-2">
                            Vigilar e informar frecuencia y características de eliminación:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {ALERTAS_ELIMINACION.map((item) => (
                                <label key={item.value} className="cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        name="alertasVigilancia"
                                        value={item.value}
                                        checked={alertasVigilancia.includes(item.value)}
                                        onChange={() => toggleItemLista(setAlertasVigilancia, item.value)}
                                        className="peer sr-only"
                                    />
                                    <div className="w-full py-2 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                        {item.label}
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. SECCIÓN TERAPIA */}
                <div>
                    <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mb-1 mt-2">
                        Terapia
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {TERAPIAS.map((terapia) => (
                            <label key={terapia.value} className="cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    name="terapias"
                                    value={terapia.value}
                                    checked={terapias.includes(terapia.value)}
                                    onChange={() => toggleItemLista(setTerapias, terapia.value)}
                                    className="chk-terapia peer sr-only"
                                />
                                <div className="w-full py-2 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                    {terapia.label}
                                </div>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {/* Botón Inferior a la Derecha */}
            <div className="lg:col-span-12 flex justify-end w-full ">
                <button
                    type="button"
                    onClick={handleGuardarClick}
                    className="ml-auto px-9 py-2 bg-blue-900/90 hover:bg-blue-900/80 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                >
                    Guardar
                </button>
            </div>
        </div>
    );
}