import { useEffect, useMemo, useRef, useState } from 'react';

const DOMINIOS_NANDA = [
    { value: 'Promoción de la salud', label: 'Promoción de la salud' },
    { value: 'Nutrición', label: 'Nutrición' },
    { value: 'Eliminación e intercambio', label: 'Eliminación e intercambio' },
    { value: 'Actividad / Reposo', label: 'Actividad / Reposo' },
    { value: 'Percepción / Cognición', label: 'Percepción / Cognición' },
    { value: 'Autopercepción', label: 'Autopercepción' },
    { value: 'Rol / Relaciones', label: 'Rol / Relaciones' },
    { value: 'Sexualidad', label: 'Sexualidad' },
    { value: 'Afrontamiento / Tolerancia al estrés', label: 'Afrontamiento / Estrés' },
    { value: 'Principios vitales', label: 'Principios vitales' },
    { value: 'Seguridad / Protección', label: 'Seguridad / Protección' },
    { value: 'Confort', label: 'Confort' },
    { value: 'Crecimiento / Desarrollo', label: 'Crecimiento / Desarrollo' },
];

const RIESGOS_CLINICOS_SIMPLES = [
    'Fuga, suicidio o robo de niños',
    'Broncoaspiración',
    'Desnutrición',
    'Riesgo de flebitis',
];

function crearFilaRiesgoIP(fila = {}) {
    return {
        id: fila.id || (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
        tipoRiesgoIP: String(fila.tipoRiesgoIP ?? ''),
        descripcionRiesgoIP: String(fila.descripcionRiesgoIP ?? ''),
        conductaRiesgoIP: String(fila.conductaRiesgoIP ?? ''),
    };
}

function normalizarArrayTexto(valor) {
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

function construirPayloadDominios({
                                      dominiosSeleccionados,
                                      alergiaActiva,
                                      detalleAlergia,
                                      riesgosSimples,
                                      caidasActivas,
                                      fechaRevisionCaidas,
                                      riesgoPiel,
                                      fechaRevisionPiel,
                                      tieneRiesgosIP,
                                      filasRiesgosIP,
                                      comentarios,
                                  }) {
    const dominiosLimpios = normalizarArrayTexto(dominiosSeleccionados);
    const simplesLimpios = normalizarArrayTexto(riesgosSimples);
    const alergiaTxt = detalleAlergia.trim();
    const pielTxt = riesgoPiel.trim();
    const fechaPielTxt = fechaRevisionPiel.trim();
    const fechaCaidasTxt = fechaRevisionCaidas.trim();
    const comentariosTxt = comentarios.trim();

    const riesgosClinicosLista = [
        ...(alergiaActiva
            ? [alergiaTxt ? `Alergia: ${alergiaTxt}` : 'Alergia a medicamentos o alimentos']
            : []),
        ...simplesLimpios,
        ...(caidasActivas
            ? [fechaCaidasTxt ? `Caídas (rev. ${fechaCaidasTxt})` : 'Caídas']
            : []),
    ];

    const filasActivasIP = tieneRiesgosIP
        ? filasRiesgosIP.filter(
            (f) =>
                f.tipoRiesgoIP.trim() ||
                f.descripcionRiesgoIP.trim() ||
                f.conductaRiesgoIP.trim()
        )
        : [];

    const riesgosIPTexto = filasActivasIP
        .map((f) => {
            const partes = [
                f.tipoRiesgoIP.trim(),
                f.descripcionRiesgoIP.trim(),
                f.conductaRiesgoIP.trim() ? `Conducta: ${f.conductaRiesgoIP.trim()}` : '',
            ].filter(Boolean);
            return partes.join(' — ');
        })
        .join(' | ');

    let totalRiesgos = riesgosClinicosLista.length;
    if (pielTxt) totalRiesgos += 1;
    if (tieneRiesgosIP) {
        totalRiesgos += filasRiesgosIP.filter((f) => f.tipoRiesgoIP.trim() !== '').length;
    }

    const nivelUpper = pielTxt.toUpperCase();
    const textoBadge =
        totalRiesgos === 0
            ? '0 riesgos activos'
            : totalRiesgos === 1
                ? '1 riesgo activo'
                : `${totalRiesgos} riesgos activos`;

    return {
        estadoAcordeon: {
            totalRiesgos,
            textoBadge,
            esRiesgoPielAlto: nivelUpper === 'ALTO',
            esRiesgoPielMedio: nivelUpper === 'MEDIO',
            esRiesgoPielBajo: nivelUpper === 'BAJO',
        },
        datos: {
            dominios: dominiosLimpios,
            dominiosTexto: dominiosLimpios.join(', '),
            alergiaActiva,
            detalleAlergia: alergiaTxt,
            riesgosSimples: simplesLimpios,
            caidasActivas,
            fechaRevisionCaidas: fechaCaidasTxt,
            riesgosClinicos: riesgosClinicosLista,
            riesgosClinicosTexto: riesgosClinicosLista.join(' · '),
            riesgoPiel: pielTxt,
            fechaRevisionPiel: fechaPielTxt,
            tieneRiesgosIP,
            filasRiesgosIP: filasRiesgosIP.map(crearFilaRiesgoIP),
            riesgosIndividualesTexto: riesgosIPTexto,
            comentarios: comentariosTxt,
        },
    };
}

export default function ModuloDominios({
                                           clavePacienteFecha = '',
                                           datosIniciales = null,
                                           onCambioEstado,
                                           onCambioDatos,
                                           onGuardar,
                                       }) {
    const wrapperDominiosRef = useRef(null);
    const inputAlergiaRef = useRef(null);
    const fechaCaidasRef = useRef(null);
    const textareasRef = useRef(new Map());

    const onCambioEstadoRef = useRef(onCambioEstado);
    const onCambioDatosRef = useRef(onCambioDatos);
    onCambioEstadoRef.current = onCambioEstado;
    onCambioDatosRef.current = onCambioDatos;

    const datosInicialesRef = useRef(datosIniciales);
    datosInicialesRef.current = datosIniciales;

    // Dominios NANDA
    const [dropdownAbierto, setDropdownAbierto] = useState(false);
    const [dominiosSeleccionados, setDominiosSeleccionados] = useState([]);

    // Riesgos clínicos
    const [alergiaActiva, setAlergiaActiva] = useState(false);
    const [detalleAlergia, setDetalleAlergia] = useState('');
    const [riesgosSimples, setRiesgosSimples] = useState([]);
    const [caidasActivas, setCaidasActivas] = useState(false);
    const [fechaRevisionCaidas, setFechaRevisionCaidas] = useState('');

    // Lesiones de piel
    const [fechaRevisionPiel, setFechaRevisionPiel] = useState('');
    const [riesgoPiel, setRiesgoPiel] = useState('');

    // Riesgos individuales / poblacionales
    const [tieneRiesgosIP, setTieneRiesgosIP] = useState(false);
    const [filasRiesgosIP, setFilasRiesgosIP] = useState(() => [crearFilaRiesgoIP()]);

    // Comentarios
    const [comentarios, setComentarios] = useState('');

    const firmaEstadoRef = useRef('');
    const firmaDatosRef = useRef('');

    // Hidratación SOLO cuando cambia clavePacienteFecha (evita bucles por re-render de datosIniciales)
    const ultimaClaveRef = useRef(null);
    useEffect(() => {
        const claveActual = clavePacienteFecha || '__default__';
        if (ultimaClaveRef.current === claveActual) return;
        ultimaClaveRef.current = claveActual;

        const base =
            datosInicialesRef.current && typeof datosInicialesRef.current === 'object'
                ? datosInicialesRef.current
                : {};

        const dominiosBase = normalizarArrayTexto(base.dominios ?? base.dominiosTexto);
        const riesgosBase = normalizarArrayTexto(base.riesgosClinicos);

        const alergiaBase =
            typeof base.alergiaActiva === 'boolean'
                ? base.alergiaActiva
                : Boolean(base.detalleAlergia) ||
                riesgosBase.some((r) => r.toLowerCase().includes('alergia'));

        const simplesBase = Array.isArray(base.riesgosSimples)
            ? normalizarArrayTexto(base.riesgosSimples)
            : RIESGOS_CLINICOS_SIMPLES.filter((r) => riesgosBase.includes(r));

        const caidasBase =
            typeof base.caidasActivas === 'boolean'
                ? base.caidasActivas
                : Boolean(base.fechaRevisionCaidas) ||
                riesgosBase.some((r) => r.toLowerCase().includes('caídas'));

        const filasBase =
            Array.isArray(base.filasRiesgosIP) && base.filasRiesgosIP.length > 0
                ? base.filasRiesgosIP.map(crearFilaRiesgoIP)
                : [crearFilaRiesgoIP()];

        setDominiosSeleccionados(dominiosBase);
        setAlergiaActiva(alergiaBase);
        setDetalleAlergia(String(base.detalleAlergia ?? ''));
        setRiesgosSimples(simplesBase);
        setCaidasActivas(caidasBase);
        setFechaRevisionCaidas(String(base.fechaRevisionCaidas ?? ''));
        setFechaRevisionPiel(String(base.fechaRevisionPiel ?? base.fechaPiel ?? ''));
        setRiesgoPiel(String(base.riesgoPiel ?? base.lesionesPiel ?? ''));
        setTieneRiesgosIP(
            typeof base.tieneRiesgosIP === 'boolean'
                ? base.tieneRiesgosIP
                : filasBase.some(
                    (f) => f.tipoRiesgoIP || f.descripcionRiesgoIP || f.conductaRiesgoIP
                )
        );
        setFilasRiesgosIP(filasBase);
        setComentarios(String(base.comentarios ?? base.observaciones ?? ''));
        setDropdownAbierto(false);

        firmaEstadoRef.current = '';
        firmaDatosRef.current = '';
    }, [clavePacienteFecha]);

    // Cerrar dropdown al hacer clic fuera (mousedown evita conflictos con toggle/teclado)
    useEffect(() => {
        function handleClickFuera(evento) {
            if (wrapperDominiosRef.current && !wrapperDominiosRef.current.contains(evento.target)) {
                setDropdownAbierto(false);
            }
        }
        document.addEventListener('mousedown', handleClickFuera);
        return () => document.removeEventListener('mousedown', handleClickFuera);
    }, []);

    const payloadActual = useMemo(
        () =>
            construirPayloadDominios({
                dominiosSeleccionados,
                alergiaActiva,
                detalleAlergia,
                riesgosSimples,
                caidasActivas,
                fechaRevisionCaidas,
                riesgoPiel,
                fechaRevisionPiel,
                tieneRiesgosIP,
                filasRiesgosIP,
                comentarios,
            }),
        [
            dominiosSeleccionados,
            alergiaActiva,
            detalleAlergia,
            riesgosSimples,
            caidasActivas,
            fechaRevisionCaidas,
            riesgoPiel,
            fechaRevisionPiel,
            tieneRiesgosIP,
            filasRiesgosIP,
            comentarios,
        ]
    );

    // Sincronizar estado del acordeón y snapshot solo cuando cambie el contenido real
    useEffect(() => {
        const firmaEstado = JSON.stringify(payloadActual.estadoAcordeon);
        if (firmaEstado !== firmaEstadoRef.current) {
            firmaEstadoRef.current = firmaEstado;
            onCambioEstadoRef.current?.(payloadActual.estadoAcordeon);
        }

        const firmaDatos = JSON.stringify(payloadActual.datos);
        if (firmaDatos !== firmaDatosRef.current) {
            firmaDatosRef.current = firmaDatos;
            onCambioDatosRef.current?.(payloadActual.datos);
        }
    }, [payloadActual]);

    // Reajustar altura de textareas cuando cambian las filas o se activa el bloque
    useEffect(() => {
        textareasRef.current.forEach((el) => {
            if (!el) return;
            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight}px`;
        });
    }, [filasRiesgosIP, tieneRiesgosIP]);

    function toggleDominio(valor) {
        setDominiosSeleccionados((prev) =>
            prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
        );
    }

    function quitarDominioNanda(evento, valor) {
        evento.stopPropagation();
        setDominiosSeleccionados((prev) => prev.filter((item) => item !== valor));
    }

    function handleToggleAlergia(checked) {
        setAlergiaActiva(checked);
        if (!checked) {
            setDetalleAlergia('');
        } else {
            setTimeout(() => inputAlergiaRef.current?.focus(), 0);
        }
    }

    function handleToggleRiesgoSimple(valor) {
        setRiesgosSimples((prev) =>
            prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
        );
    }

    function handleToggleCaidas(checked) {
        setCaidasActivas(checked);
        if (!checked) {
            setFechaRevisionCaidas('');
        } else {
            setTimeout(() => fechaCaidasRef.current?.focus(), 0);
        }
    }

    function seleccionarRiesgoPiel(nivel) {
        setRiesgoPiel((prev) => (prev === nivel ? '' : nivel));
    }

    function handleToggleRiesgosIP(checked) {
        setTieneRiesgosIP(checked);
    }

    function agregarFilaRiesgoIP() {
        setFilasRiesgosIP((prev) => [...prev, crearFilaRiesgoIP()]);
    }

    function actualizarFilaRiesgoIP(id, campo, valor) {
        setFilasRiesgosIP((prev) =>
            prev.map((fila) => (fila.id === id ? { ...fila, [campo]: valor } : fila))
        );
    }

    function eliminarFilaRiesgoIP(id) {
        setFilasRiesgosIP((prev) => {
            if (prev.length > 1) {
                return prev.filter((fila) => fila.id !== id);
            }
            return [{ ...prev[0], tipoRiesgoIP: '', descripcionRiesgoIP: '', conductaRiesgoIP: '' }];
        });
    }

    function autoAjustarTextarea(el) {
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
    }

    function handleGuardarClick(e) {
        const formEl = e.currentTarget.closest('form');
        const formData = formEl ? new FormData(formEl) : new FormData();
        onGuardar?.(formData, payloadActual.datos);
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            {/* ===================================================================== */}
            {/* COLUMNA IZQUIERDA (4 cols): Dominios NANDA y Riesgos Clínicos         */}
            {/* ===================================================================== */}
            <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl pl-5 pr-6 pt-3 pb-4 shadow-2xs flex flex-col gap-4">
                {/* Bloque Dominios NANDA (Selección Múltiple Interna) */}
                <div className="relative" id="wrapperDominiosNanda" ref={wrapperDominiosRef}>
                    <label className="uppercase block text-sm font-extrabold text-blue-900/90 mb-2">
                        Dominios NANDA
                    </label>

                    {/* Caja del selector */}
                    <div
                        id="btnDropdownDominios"
                        role="button"
                        tabIndex={0}
                        aria-expanded={dropdownAbierto}
                        onClick={() => setDropdownAbierto((prev) => !prev)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setDropdownAbierto((prev) => !prev);
                            }
                        }}
                        className="w-full min-h-[30px] bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 flex items-center justify-between gap-2 focus:outline-none focus:border-blue-500 focus:bg-white transition cursor-pointer"
                    >
                        <div className="flex flex-wrap items-center gap-1.5 flex-1">
                            {dominiosSeleccionados.length === 0 ? (
                                <span id="textoPlaceholderDominios" className="text-slate-500">
                                    Selecciona el dominio
                                </span>
                            ) : (
                                <div id="chipsDominiosSeleccionados" className="flex flex-wrap items-center gap-1.5">
                                    {dominiosSeleccionados.map((valor) => {
                                        const item = DOMINIOS_NANDA.find((d) => d.value === valor);
                                        const textoChip = item?.label || valor;
                                        return (
                                            <span
                                                key={valor}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold"
                                            >
                                                <span>{textoChip}</span>
                                                <button
                                                    type="button"
                                                    onClick={(e) => quitarDominioNanda(e, valor)}
                                                    title="Quitar dominio"
                                                    className="text-blue-400 hover:text-blue-700 font-bold leading-none ml-0.5 cursor-pointer"
                                                >
                                                    &times;
                                                </button>
                                            </span>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <svg
                            id="iconoDropdownDominios"
                            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                                dropdownAbierto ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>

                    {/* Lista desplegable con Checkboxes */}
                    <div
                        id="listaDropdownDominios"
                        className={`${
                            dropdownAbierto ? '' : 'hidden'
                        } absolute left-0 right-0 z-30 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto p-1.5 space-y-0.5`}
                    >
                        {DOMINIOS_NANDA.map((dominio) => {
                            const checked = dominiosSeleccionados.includes(dominio.value);
                            return (
                                <label
                                    key={dominio.value}
                                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 text-xs text-slate-700 cursor-pointer select-none"
                                >
                                    <input
                                        type="checkbox"
                                        name="dominios"
                                        value={dominio.value}
                                        data-label={dominio.label}
                                        checked={checked}
                                        onChange={() => toggleDominio(dominio.value)}
                                        className="chk-dominio w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>{dominio.value}</span>
                                </label>
                            );
                        })}
                    </div>
                </div>

                {/* Bloque Riesgos Clínicos */}
                <div>
                    <h3 className="uppercase text-sm font-extrabold text-blue-900/90">Riesgos clínicos</h3>

                    <div className="space-y-2.5 text-xs text-slate-700">
                        {/* Alergia a medicamentos o alimentos + Input */}
                        <div className="flex items-center justify-between gap-2 pt-1">
                            <label className="flex items-center gap-2.5 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    id="chkAlergia"
                                    name="riesgosClinicos"
                                    value="Alergia a medicamentos o alimentos"
                                    checked={alergiaActiva}
                                    onChange={(e) => handleToggleAlergia(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer riesgo-check"
                                />
                                <span>Alergia a medicamentos o alimentos</span>
                            </label>
                            <input
                                ref={inputAlergiaRef}
                                type="text"
                                id="inputAlergia"
                                name="detalleAlergia"
                                disabled={!alergiaActiva}
                                value={detalleAlergia}
                                onChange={(e) => setDetalleAlergia(e.target.value)}
                                placeholder="Escribir..."
                                className="w-24 sm:w-32 px-2.5 py-0.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                            />
                        </div>

                        {/* Riesgos clínicos simples */}
                        {RIESGOS_CLINICOS_SIMPLES.map((riesgo) => (
                            <label
                                key={riesgo}
                                className="flex items-center gap-2.5 cursor-pointer select-none"
                            >
                                <input
                                    type="checkbox"
                                    name="riesgosClinicos"
                                    value={riesgo}
                                    checked={riesgosSimples.includes(riesgo)}
                                    onChange={() => handleToggleRiesgoSimple(riesgo)}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer riesgo-check"
                                />
                                <span>{riesgo}</span>
                            </label>
                        ))}

                        {/* Riesgo de caídas + Fecha próxima revisión */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="flex items-center gap-2.5 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    id="chkCaidas"
                                    name="riesgosClinicos"
                                    value="Caídas"
                                    checked={caidasActivas}
                                    onChange={(e) => handleToggleCaidas(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer riesgo-check"
                                />
                                <span>Riesgo de caídas</span>
                            </label>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10.5px] text-slate-400 ">Fecha próxima revisión</span>
                                <input
                                    ref={fechaCaidasRef}
                                    type="date"
                                    id="fechaCaidas"
                                    name="fechaRevisionCaidas"
                                    disabled={!caidasActivas}
                                    value={fechaRevisionCaidas}
                                    onChange={(e) => setFechaRevisionCaidas(e.target.value)}
                                    className="pl-4 w-28 px-1 py-0.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg text-slate-600 disabled:opacity-35 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================================================================== */}
            {/* COLUMNA CENTRAL (5 cols): Lesiones de Piel + Riesgos Ind. y Poblac.   */}
            {/* ===================================================================== */}
            <div className="lg:col-span-5 flex flex-col gap-3">
                {/* Tarjeta Superior: Lesiones de Piel */}
                <div className="bg-white border border-slate-200/90 rounded-2xl pb-5 pl-5 pr-5 pt-4 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between pb-4">
                        <h3 className="uppercase text-sm font-extrabold text-blue-900/90">Lesiones de Piel</h3>
                        <div className="flex items-center gap-2">
                            <span className="text-[10.5px] text-slate-400" >Fecha próxima revisión</span>
                            <input
                                type="date"
                                id="fechaLesionesPiel"
                                name="fechaRevisionPiel"
                                value={fechaRevisionPiel}
                                onChange={(e) => setFechaRevisionPiel(e.target.value)}
                                className="w-28 px-2 py-0.5 pl-3 text-[11px] bg-slate-50 border border-slate-200 rounded-lg text-slate-600 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                            />
                        </div>
                    </div>

                    <input type="hidden" id="nivelRiesgoPiel" name="riesgoPiel" value={riesgoPiel} />

                    {/* 3 Botones tipo píldora: Riesgo bajo / medio / alto */}
                    <div className="grid grid-cols-3 gap-2.5 mt-1">
                        <button
                            type="button"
                            data-nivel="Bajo"
                            onClick={() => seleccionarRiesgoPiel('Bajo')}
                            className={`btn-piel py-2 px-3 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 text-emerald-600 text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                riesgoPiel === 'Bajo'
                                    ? 'ring-2 ring-offset-1 ring-emerald-500 font-bold'
                                    : 'font-semibold'
                            }`}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Riesgo bajo
                        </button>

                        <button
                            type="button"
                            data-nivel="Medio"
                            onClick={() => seleccionarRiesgoPiel('Medio')}
                            className={`btn-piel py-2 px-3 rounded-xl border border-amber-200 bg-amber-50/40 hover:bg-amber-50 text-amber-600 text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                riesgoPiel === 'Medio'
                                    ? 'ring-2 ring-offset-1 ring-amber-500 font-bold'
                                    : 'font-semibold'
                            }`}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Riesgo medio
                        </button>

                        <button
                            type="button"
                            data-nivel="Alto"
                            onClick={() => seleccionarRiesgoPiel('Alto')}
                            className={`btn-piel py-2 px-3 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-rose-50 text-rose-500 text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                riesgoPiel === 'Alto'
                                    ? 'ring-2 ring-offset-1 ring-rose-500 font-bold'
                                    : 'font-semibold'
                            }`}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Riesgo alto
                        </button>
                    </div>
                </div>

                {/* TARJETA: RIESGOS INDIVIDUALES / POBLACIONALES */}
                <div className="bg-white border border-slate-200/90 rounded-xl pt-3 pb-3 pl-6 pr-6 shadow-2xs">
                    {/* Cabecera: Título + Switch | Botón + Agregar fila */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                            <h3 className="uppercase text-sm font-extrabold text-blue-900/90">
                                Riesgos Individuales / Poblacionales
                            </h3>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    id="switchRiesgosIP"
                                    name="tieneRiesgosIP"
                                    checked={tieneRiesgosIP}
                                    onChange={(e) => handleToggleRiesgosIP(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-800/90" />
                            </label>
                        </div>

                        <button
                            type="button"
                            id="btnAgregarRiesgoIP"
                            onClick={agregarFilaRiesgoIP}
                            disabled={!tieneRiesgosIP}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-blue-900/90 hover:bg-blue-700 disabled:bg-blue-900/20 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
                        >
                            <span>+ Agregar fila</span>
                        </button>
                    </div>

                    {/* Contenedor de Tabla */}
                    <div
                        id="contenedorTablaRiesgosIP"
                        className={`w-full transition-opacity duration-200 ${
                            tieneRiesgosIP
                                ? 'opacity-100'
                                : 'opacity-30 pointer-events-none select-none'
                        }`}
                    >
                        {/* Encabezado de columnas */}
                        <div className="grid grid-cols-[25%_32.5%_32.5%_10%] items-center bg-blue-900/5 rounded-sm px-3.5 py-1.5 text-[10.5px] font-bold tracking-wider text-blue-900/80 uppercase">
                            <div className="pr-2">Tipo Riesgo</div>
                            <div className="px-2">Riesgo</div>
                            <div className="px-2">Conducta</div>
                            <div className="text-center">Acción</div>
                        </div>

                        {/* Cuerpo de filas dinámicas */}
                        <div id="listaFilasRiesgosIP" className="divide-y divide-slate-200/80">
                            {filasRiesgosIP.map((fila) => {
                                const tieneTipo = fila.tipoRiesgoIP !== '';
                                return (
                                    <div
                                        key={fila.id}
                                        className="fila-riesgo-ip grid grid-cols-[25%_32.5%_32.5%_10%] items-start px-3.5 pt-2 bg-white even:bg-slate-50/90 transition"
                                    >
                                        {/* Columna 1: Tipo Riesgo */}
                                        <div className="pr-2">
                                            <select
                                                name="tipoRiesgoIP"
                                                disabled={!tieneRiesgosIP}
                                                value={fila.tipoRiesgoIP}
                                                onChange={(e) =>
                                                    actualizarFilaRiesgoIP(fila.id, 'tipoRiesgoIP', e.target.value)
                                                }
                                                className={`campo-riesgo-ip select-tipo-riesgo w-full truncate appearance-none -ml-3 pl-2.5 pr-2 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl disabled:bg-slate-50/70 focus:outline-none focus:border-blue-500 transition cursor-pointer ${
                                                    tieneTipo ? 'text-slate-700' : 'text-slate-300'
                                                }`}
                                            >
                                                <option value="">Seleccionar Riesgo</option>
                                                <option value="Riesgo poblacional">Poblacional</option>
                                                <option value="Riesgo Individual">Individual</option>
                                            </select>
                                        </div>

                                        {/* Columna 2: Riesgo */}
                                        <div>
                                            <textarea
                                                ref={(el) => {
                                                    if (el) textareasRef.current.set(`${fila.id}-desc`, el);
                                                    else textareasRef.current.delete(`${fila.id}-desc`);
                                                }}
                                                name="descripcionRiesgoIP"
                                                rows={2}
                                                disabled={!tieneRiesgosIP}
                                                value={fila.descripcionRiesgoIP}
                                                onChange={(e) => {
                                                    actualizarFilaRiesgoIP(fila.id, 'descripcionRiesgoIP', e.target.value);
                                                    autoAjustarTextarea(e.target);
                                                }}
                                                placeholder="Escribir riesgo"
                                                className="campo-riesgo-ip w-full text-xs leading-relaxed text-slate-700 placeholder-slate-400 bg-transparent border border-transparent focus:border-slate-200 focus:bg-white rounded-lg px-2 py-1 resize-none focus:outline-none transition"
                                            />
                                        </div>

                                        {/* Columna 3: Conducta */}
                                        <div>
                                            <textarea
                                                ref={(el) => {
                                                    if (el) textareasRef.current.set(`${fila.id}-cond`, el);
                                                    else textareasRef.current.delete(`${fila.id}-cond`);
                                                }}
                                                name="conductaRiesgoIP"
                                                rows={2}
                                                disabled={!tieneRiesgosIP}
                                                value={fila.conductaRiesgoIP}
                                                onChange={(e) => {
                                                    actualizarFilaRiesgoIP(fila.id, 'conductaRiesgoIP', e.target.value);
                                                    autoAjustarTextarea(e.target);
                                                }}
                                                placeholder="Escribir conducta"
                                                className="campo-riesgo-ip w-full text-xs leading-relaxed text-slate-700 placeholder-slate-400 bg-transparent border border-transparent focus:border-slate-200 focus:bg-white rounded-lg px-2 py-1 resize-none focus:outline-none transition"
                                            />
                                        </div>

                                        {/* Columna 4: Acción */}
                                        <div className="flex justify-center">
                                            <button
                                                type="button"
                                                disabled={!tieneRiesgosIP}
                                                onClick={() => eliminarFilaRiesgoIP(fila.id)}
                                                title="Eliminar fila"
                                                className="campo-riesgo-ip w-8 h-8 rounded-lg bg-[#A6A6A6] hover:bg-red-500 disabled:opacity-40 disabled:hover:bg-[#A6A6A6] text-white flex items-center justify-center transition cursor-pointer"
                                            >
                                                <svg
                                                    className="w-4 h-4"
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
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================================================================== */}
            {/* COLUMNA DERECHA (3 cols): Comentarios de Enfermería                   */}
            {/* ===================================================================== */}
            <div className="lg:col-span-3 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col">
                <label
                    htmlFor="comentariosEnfermeria"
                    className="uppercase text-sm font-extrabold text-blue-900/90 mb-3"
                >
                    Comentarios
                </label>
                <textarea
                    id="comentariosEnfermeria"
                    name="comentarios"
                    rows={5}
                    value={comentarios}
                    onChange={(e) => setComentarios(e.target.value)}
                    placeholder="Escribir comentarios"
                    className="w-full flex-1 min-h-[205px] p-3 text-xs text-slate-700 placeholder-slate-400 bg-white border border-blue-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 resize-y transition"
                />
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