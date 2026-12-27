import { useEffect, useRef, useState } from 'react';

const OPCIONES_EXTREMIDAD = ['MSD', 'MSI', 'MID', 'MII'];

const MEDIDAS_SEGURIDAD_SIMPLES = [
    { value: 'TUTOR_EXTERNO', label: 'Tutor externo', colClass: 'sm:col-span-5' },
    { value: 'CON_FERULA', label: 'Con férula', colClass: '' },
    { value: 'CABESTRILLO', label: 'Cabestrillo', colClass: '' },
];

const AISLAMIENTOS = [
    {
        value: 'Protector',
        label: 'Protector',
        idChk: 'chkAislProtector',
        idIni: 'iniProtector',
        idFin: 'finProtector',
        nameIni: 'fechaInicioProtector',
        nameFin: 'fechaFinProtector',
    },
    {
        value: 'Contacto',
        label: 'Contacto',
        idChk: 'chkAislContacto',
        idIni: 'iniContacto',
        idFin: 'finContacto',
        nameIni: 'fechaInicioContacto',
        nameFin: 'fechaFinContacto',
    },
    {
        value: 'Aéreo',
        label: 'Aéreo',
        idChk: 'chkAislAereo',
        idIni: 'iniAereo',
        idFin: 'finAereo',
        nameIni: 'fechaInicioAereo',
        nameFin: 'fechaFinAereo',
    },
    {
        value: 'Gotas',
        label: 'Gotas',
        idChk: 'chkAislGotas',
        idIni: 'iniGotas',
        idFin: 'finGotas',
        nameIni: 'fechaInicioGotas',
        nameFin: 'fechaFinGotas',
    },
];

const GERMENES_SUGERIDOS = [
    'SARM (Staphylococcus aureus)',
    'Klebsiella pneumoniae KPC',
    'Clostridioides difficile',
    'Pseudomonas aeruginosa MDR',
    'Mycobacterium tuberculosis',
    'Influenza A / B',
    'SARS-CoV-2',
];

function crearEstadoAislamientosInicial(planInicial) {
    const base = {};
    for (const item of AISLAMIENTOS) {
        const prev = planInicial?.aislamientosDetalle?.[item.value];
        const activa =
            Boolean(prev?.activa) ||
            Boolean(planInicial?.aislamientos?.includes(item.value));
        base[item.value] = {
            activa,
            inicio: activa ? prev?.inicio ?? '' : '',
            fin: activa ? prev?.fin ?? '' : '',
        };
    }
    return base;
}

export default function ModuloSeguridad({
                                            clavePacienteFecha = '',
                                            planInicial,
                                            onCambioEstado,
                                            onCambioDatos,
                                            onChange,
                                            onGuardar,
                                        }) {
    const cuidadosGoteoRef = useRef(null);
    const detalleEnfermeriaRef = useRef(null);
    const fechaComiteRef = useRef(null);

    const planInicialRef = useRef(planInicial);
    planInicialRef.current = planInicial;

    // Medidas de seguridad y sujeción
    const [extremidadElevada, setExtremidadElevada] = useState(
        Boolean(planInicial?.extremidadElevada)
    );
    const [extremidadAfectada, setExtremidadAfectada] = useState(
        planInicial?.extremidadAfectada ?? 'MSD'
    );
    const [medidasSeguridad, setMedidasSeguridad] = useState(
        planInicial?.medidasSeguridad ?? []
    );
    const [medidasSujecion, setMedidasSujecion] = useState(
        planInicial?.medidasSujecion ?? []
    );
    const [tipoReposo, setTipoReposo] = useState(planInicial?.tipoReposo ?? '');

    // Movilización y ejercicios
    const [movilizarEn, setMovilizarEn] = useState(planInicial?.movilizarEn ?? []);
    const [ejercicios, setEjercicios] = useState(planInicial?.ejercicios ?? []);

    // Control de LA y LE
    const [controlLaLe, setControlLaLe] = useState(Boolean(planInicial?.controlLaLe));
    const [cuidadosGoteo, setCuidadosGoteo] = useState(planInicial?.cuidadosGoteo ?? '');
    const [reponerCon, setReponerCon] = useState(planInicial?.reponerCon ?? '');

    // Aislamientos y germen
    const [aislamientosState, setAislamientosState] = useState(() =>
        crearEstadoAislamientosInicial(planInicial)
    );
    const [germenAislamiento, setGermenAislamiento] = useState(
        planInicial?.germenAislamiento ?? ''
    );

    // Herida y curación
    const [ubicacionHerida, setUbicacionHerida] = useState(
        planInicial?.ubicacionHerida ?? ''
    );
    const [requiereCuracion, setRequiereCuracion] = useState(
        Boolean(planInicial?.requiereCuracion)
    );
    const [curacionEnfermeria, setCuracionEnfermeria] = useState(
        Boolean(planInicial?.curacionEnfermeria)
    );
    const [detalleCuracionEnfermeria, setDetalleCuracionEnfermeria] = useState(
        planInicial?.detalleCuracionEnfermeria ?? ''
    );
    const [curacionComite, setCuracionComite] = useState(
        Boolean(planInicial?.curacionComite)
    );
    const [fechaCuracionComite, setFechaCuracionComite] = useState(
        planInicial?.fechaCuracionComite ?? ''
    );

    // Rehidratar solo cuando cambie la clave paciente-fecha
    const clavePreviaRef = useRef(clavePacienteFecha);
    useEffect(() => {
        if (clavePreviaRef.current === clavePacienteFecha) return;
        clavePreviaRef.current = clavePacienteFecha;

        const base = planInicialRef.current ?? {};
        setExtremidadElevada(Boolean(base?.extremidadElevada));
        setExtremidadAfectada(base?.extremidadAfectada ?? 'MSD');
        setMedidasSeguridad(base?.medidasSeguridad ?? []);
        setMedidasSujecion(base?.medidasSujecion ?? []);
        setTipoReposo(base?.tipoReposo ?? '');
        setMovilizarEn(base?.movilizarEn ?? []);
        setEjercicios(base?.ejercicios ?? []);
        setControlLaLe(Boolean(base?.controlLaLe));
        setCuidadosGoteo(base?.cuidadosGoteo ?? '');
        setReponerCon(base?.reponerCon ?? '');
        setAislamientosState(crearEstadoAislamientosInicial(base));
        setGermenAislamiento(base?.germenAislamiento ?? '');
        setUbicacionHerida(base?.ubicacionHerida ?? '');
        setRequiereCuracion(Boolean(base?.requiereCuracion));
        setCuracionEnfermeria(Boolean(base?.curacionEnfermeria));
        setDetalleCuracionEnfermeria(base?.detalleCuracionEnfermeria ?? '');
        setCuracionComite(Boolean(base?.curacionComite));
        setFechaCuracionComite(base?.fechaCuracionComite ?? '');
    }, [clavePacienteFecha]);

    function construirPayloadSeguridad() {
        const aislamientosActivos = AISLAMIENTOS.filter(
            (i) => aislamientosState[i.value]?.activa
        ).map((i) => i.value);

        const seguridadTags = [
            ...(extremidadElevada
                ? [`Extremidad elevada (${extremidadAfectada})`]
                : []),
            ...medidasSeguridad.filter((m) => m !== 'EXTREMIDAD_ELEVADA'),
            ...medidasSujecion,
            ...(tipoReposo.trim() ? [`Reposo: ${tipoReposo.trim()}`] : []),
        ];

        const movilizacionTags = [
            ...movilizarEn.map((m) => `Movilizar: ${m}`),
            ...ejercicios.map((e) => `Ejercicio: ${e}`),
        ];

        const partesLiquidos = [];
        if (controlLaLe) {
            partesLiquidos.push('Control de LA y LE');
            if (cuidadosGoteo.trim()) partesLiquidos.push(`Goteo: ${cuidadosGoteo.trim()}`);
            if (reponerCon.trim()) partesLiquidos.push(`Reponer: ${reponerCon.trim()}`);
        }

        const partesAislamiento = aislamientosActivos.map((tipo) => {
            const det = aislamientosState[tipo];
            const rango = [det?.inicio, det?.fin].filter(Boolean).join(' a ');
            return rango ? `${tipo} (${rango})` : tipo;
        });
        if (germenAislamiento.trim()) {
            partesAislamiento.push(`Germen: ${germenAislamiento.trim()}`);
        }

        const partesCuracion = [];
        if (ubicacionHerida.trim()) partesCuracion.push(`Herida: ${ubicacionHerida.trim()}`);
        if (requiereCuracion) {
            if (curacionEnfermeria) {
                partesCuracion.push(
                    detalleCuracionEnfermeria.trim()
                        ? `Curación enfermería (${detalleCuracionEnfermeria.trim()})`
                        : 'Curación enfermería'
                );
            }
            if (curacionComite) {
                partesCuracion.push(
                    fechaCuracionComite
                        ? `Curación comité (${fechaCuracionComite})`
                        : 'Curación comité'
                );
            }
        }

        return {
            extremidadElevada,
            extremidadAfectada,
            medidasSeguridad,
            medidasSujecion,
            tipoReposo,
            movilizarEn,
            ejercicios,
            controlLaLe,
            cuidadosGoteo,
            reponerCon,
            aislamientos: aislamientosActivos,
            aislamientosDetalle: aislamientosState,
            germenAislamiento,
            ubicacionHerida,
            requiereCuracion,
            curacionEnfermeria,
            detalleCuracionEnfermeria,
            curacionComite,
            fechaCuracionComite,
            // Claves normalizadas para TabPlanCuidados e impresión
            seguridadTags,
            movilizacionTags,
            controlLiquidosTexto: partesLiquidos.join(' · '),
            aislamientoTexto: partesAislamiento.join(' · '),
            heridaTexto: partesCuracion.join(' · '),
        };
    }

    const payloadRef = useRef(construirPayloadSeguridad);
    payloadRef.current = construirPayloadSeguridad;

    const onCambioDatosRef = useRef(onCambioDatos);
    const onChangeRef = useRef(onChange);
    onCambioDatosRef.current = onCambioDatos;
    onChangeRef.current = onChange;

    const firmaPreviaRef = useRef('');

    // Sincronizar píldoras del Acordeón 3 y planAcumulado en tiempo real
    useEffect(() => {
        const aislamientosActivos = AISLAMIENTOS.filter(
            (item) => aislamientosState[item.value]?.activa
        ).map((item) => item.value);

        const textoAislamiento =
            aislamientosActivos.length === 0
                ? ''
                : aislamientosActivos.length === 1
                    ? `Aislamiento por ${aislamientosActivos[0]} activo`
                    : `Aislamiento (${aislamientosActivos.join(', ')}) activo`;

        const tienePotasio =
            controlLaLe && reponerCon.toLowerCase().includes('potasio');

        onCambioEstado?.({
            aislamientosActivos,
            textoAislamiento,
            tienePotasio,
            resumen: '',
        });

        const payload = payloadRef.current();
        const firma = JSON.stringify(payload);
        if (firma !== firmaPreviaRef.current) {
            firmaPreviaRef.current = firma;
            onCambioDatosRef.current?.(payload);
            onChangeRef.current?.(payload);
        }
    }, [
        extremidadElevada,
        extremidadAfectada,
        medidasSeguridad,
        medidasSujecion,
        tipoReposo,
        movilizarEn,
        ejercicios,
        controlLaLe,
        cuidadosGoteo,
        reponerCon,
        aislamientosState,
        germenAislamiento,
        ubicacionHerida,
        requiereCuracion,
        curacionEnfermeria,
        detalleCuracionEnfermeria,
        curacionComite,
        fechaCuracionComite,
        onCambioEstado,
    ]);

    function toggleLista(setter, valor) {
        setter((prev) =>
            prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
        );
    }

    function handleToggleExtremidad(checked) {
        setExtremidadElevada(checked);
        setMedidasSeguridad((prev) =>
            checked
                ? prev.includes('EXTREMIDAD_ELEVADA')
                    ? prev
                    : [...prev, 'EXTREMIDAD_ELEVADA']
                : prev.filter((item) => item !== 'EXTREMIDAD_ELEVADA')
        );
    }

    function handleToggleControlLaLe(checked) {
        setControlLaLe(checked);
        if (checked) {
            setTimeout(() => cuidadosGoteoRef.current?.focus(), 0);
        } else {
            setCuidadosGoteo('');
            setReponerCon('');
        }
    }

    function handleToggleAislamiento(valor, checked) {
        setAislamientosState((prev) => ({
            ...prev,
            [valor]: {
                activa: checked,
                inicio: checked ? prev[valor]?.inicio ?? '' : '',
                fin: checked ? prev[valor]?.fin ?? '' : '',
            },
        }));
    }

    function handleFechaAislamiento(valor, campo, fecha) {
        setAislamientosState((prev) => ({
            ...prev,
            [valor]: {
                ...prev[valor],
                [campo]: fecha,
            },
        }));
    }

    function handleToggleCuracion(checked) {
        setRequiereCuracion(checked);
        if (!checked) {
            setCuracionEnfermeria(false);
            setDetalleCuracionEnfermeria('');
            setCuracionComite(false);
            setFechaCuracionComite('');
        }
    }

    function handleToggleEnfermeria(checked) {
        setCuracionEnfermeria(checked);
        if (checked) {
            setTimeout(() => detalleEnfermeriaRef.current?.focus(), 0);
        } else {
            setDetalleCuracionEnfermeria('');
        }
    }

    function handleToggleComite(checked) {
        setCuracionComite(checked);
        if (checked) {
            setTimeout(() => fechaComiteRef.current?.focus(), 0);
        } else {
            setFechaCuracionComite('');
        }
    }

    function handleGuardarClick(e) {
        const formEl = e.currentTarget.closest('form');
        const formData = formEl ? new FormData(formEl) : new FormData();
        onGuardar?.(formData, construirPayloadSeguridad());
    }

    const tutorExterno = MEDIDAS_SEGURIDAD_SIMPLES[0];
    const medidasFilaDos = MEDIDAS_SEGURIDAD_SIMPLES.slice(1);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* ===================================================================== */}
            {/* COLUMNA IZQUIERDA (6 cols): 3 Tarjetas Independientes                 */}
            {/* ===================================================================== */}
            <div className="lg:col-span-6 flex flex-col gap-3.5">
                {/* TARJETA 1: Medidas de seguridad y protección + Medidas de sujeción */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 pb-4 shadow-2xs flex flex-col">
                    {/* Medidas de seguridad y protección */}
                    <div className="mb-3">
                        <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mb-2 -mt-2">
                            Medidas de seguridad y protección
                        </h3>

                        {/* Fila 1: Extremidad afectada elevada + Selector MSD/MSI/MID/MII | Tutor externo */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 mb-2.5 items-center">
                            <div className="sm:col-span-7 flex items-center gap-2">
                                <label className="flex-1 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        id="chkExtremidadElevada"
                                        name="medidasSeguridad[]"
                                        value="EXTREMIDAD_ELEVADA"
                                        checked={extremidadElevada}
                                        onChange={(e) => handleToggleExtremidad(e.target.checked)}
                                        className="peer sr-only"
                                    />
                                    <div className="w-full py-1.5 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                        Extremidad afectada elevada
                                    </div>
                                </label>

                                {/* Selector compacto MSD / MSI / MID / MII */}
                                <div className="relative w-20 shrink-0">
                                    <select
                                        id="selectExtremidad"
                                        name="extremidadAfectada"
                                        disabled={!extremidadElevada}
                                        value={extremidadAfectada}
                                        onChange={(e) => setExtremidadAfectada(e.target.value)}
                                        className="w-full appearance-none py-1.5 pl-2.5 pr-6 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg disabled:opacity-50 focus:outline-none focus:border-blue-500 focus:bg-white transition cursor-pointer"
                                    >
                                        {OPCIONES_EXTREMIDAD.map((op) => (
                                            <option key={op} value={op}>
                                                {op}
                                            </option>
                                        ))}
                                    </select>
                                    <svg
                                        className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            <label className={`${tutorExterno.colClass} cursor-pointer select-none`}>
                                <input
                                    type="checkbox"
                                    name="medidasSeguridad[]"
                                    value={tutorExterno.value}
                                    checked={medidasSeguridad.includes(tutorExterno.value)}
                                    onChange={() => toggleLista(setMedidasSeguridad, tutorExterno.value)}
                                    className="peer sr-only"
                                />
                                <div className="w-full py-1.5 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                    {tutorExterno.label}
                                </div>
                            </label>
                        </div>

                        {/* Fila 2: Con férula | Cabestrillo */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {medidasFilaDos.map((medida) => (
                                <label key={medida.value} className="cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        name="medidasSeguridad[]"
                                        value={medida.value}
                                        checked={medidasSeguridad.includes(medida.value)}
                                        onChange={() => toggleLista(setMedidasSeguridad, medida.value)}
                                        className="peer sr-only"
                                    />
                                    <div className="w-full py-1.5 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                        {medida.label}
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Medidas de sujeción */}
                    <div>
                        <h3 className="uppercase text-sm font-extrabold text-blue-900/90 -mb-2">
                            Medidas de sujeción
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                            <label className="sm:col-span-4 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    name="medidasSujecion[]"
                                    value="MEDIDAS_SUJECION"
                                    checked={medidasSujecion.includes('MEDIDAS_SUJECION')}
                                    onChange={() => toggleLista(setMedidasSujecion, 'MEDIDAS_SUJECION')}
                                    className="peer sr-only"
                                />
                                <div className="w-full py-1.5 px-2.5 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                    Medidas de sujeción
                                </div>
                            </label>

                            <label className="sm:col-span-5 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    name="medidasSujecion[]"
                                    value="BARANDAS_ELEVADAS"
                                    checked={medidasSujecion.includes('BARANDAS_ELEVADAS')}
                                    onChange={() => toggleLista(setMedidasSujecion, 'BARANDAS_ELEVADAS')}
                                    className="peer sr-only"
                                />
                                <div className="w-full py-1.5 px-2.5 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                    Cama con barandas elevadas
                                </div>
                            </label>

                            <div className="sm:col-span-3">
                                <label htmlFor="tipoReposo" className="block text-[10.5px] text-slate-500 mb-1">
                                    Reposo:
                                </label>
                                <input
                                    type="text"
                                    id="tipoReposo"
                                    name="tipoReposo"
                                    value={tipoReposo}
                                    onChange={(e) => setTipoReposo(e.target.value)}
                                    placeholder="Ej: Relativo"
                                    className="w-full px-3 py-1.5 text-xs bg-slate-50/70 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mt-4 mb-1.5">
                            Movilización y ejercicios
                        </h3>

                        {/* Movilizar en: */}
                        <div>
                            <span className="block text-[11px] text-slate-500 mb-0.5">Movilizar en:</span>
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { value: 'C-SILLA', label: 'Cama-Silla' },
                                    { value: 'DEAMBULAR', label: 'Deambular' },
                                    { value: 'CAMA', label: 'Cama' },
                                ].map((op) => (
                                    <label key={op.value} className="cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            name="movilizarEn[]"
                                            value={op.value}
                                            checked={movilizarEn.includes(op.value)}
                                            onChange={() => toggleLista(setMovilizarEn, op.value)}
                                            className="peer sr-only"
                                        />
                                        <div className="w-full px-3 py-1.5 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                            {op.label}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Ejercicios: */}
                    <div>
                        <span className="block text-[11px] text-slate-500 mb-0.5 mt-1">Ejercicios:</span>
                        <div className="grid grid-cols-2 gap-2">
                            {[
                                { value: 'ACTIVOS', label: 'Activos' },
                                { value: 'PASIVOS', label: 'Pasivos' },
                            ].map((op) => (
                                <label key={op.value} className="cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        name="ejercicios[]"
                                        value={op.value}
                                        checked={ejercicios.includes(op.value)}
                                        onChange={() => toggleLista(setEjercicios, op.value)}
                                        className="peer sr-only"
                                    />
                                    <div className="w-full py-1.5 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                        {op.label}
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* TARJETA 3: Control de LA y LE */}
                <div className="bg-white border border-slate-200/90 rounded-2xl px-5 pt-4 pb-4 shadow-2xs">
                    <div className="flex flex-col gap-2">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                id="chkControlLaLe"
                                name="controlLaLe"
                                checked={controlLaLe}
                                onChange={(e) => handleToggleControlLaLe(e.target.checked)}
                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            <span className="uppercase text-sm font-extrabold text-blue-900/90">
                                Control de LA y LE
                            </span>
                        </label>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 ">
                            <div>
                                <label
                                    htmlFor="cuidadosGoteo"
                                    className="block text-[10.5px] text-slate-500 mb-1"
                                >
                                    Cuidados con goteo de:
                                </label>
                                <input
                                    ref={cuidadosGoteoRef}
                                    type="text"
                                    id="cuidadosGoteo"
                                    name="cuidadosGoteo"
                                    value={cuidadosGoteo}
                                    onChange={(e) => setCuidadosGoteo(e.target.value)}
                                    placeholder="Escribir..."
                                    disabled={!controlLaLe}
                                    className="w-full px-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="reponerCon"
                                    className="block text-[10.5px] text-slate-500 mb-1"
                                >
                                    Reponer:
                                </label>
                                <input
                                    type="text"
                                    id="reponerCon"
                                    name="reponerCon"
                                    value={reponerCon}
                                    onChange={(e) => setReponerCon(e.target.value)}
                                    placeholder="Escribir..."
                                    disabled={!controlLaLe}
                                    className="w-full px-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 disabled:opacity-40 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================================================================== */}
            {/* COLUMNA DERECHA (6 cols): Precauciones de Aislamiento, Herida y Curac. */}
            {/* ===================================================================== */}
            <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col gap-3.5">
                {/* 1. PRECAUCIONES DE AISLAMIENTO */}
                <div>
                    <div className="flex items-center justify-between mb-2 -mt-2">
                        <h3 className="uppercase text-sm font-extrabold text-blue-900/90">
                            Aislamiento
                        </h3>
                        <div className="hidden sm:flex items-center pr-5 text-[10.5px] font-medium text-slate-400">
                            <span className="w-28 text-center">Fecha Inicio</span>
                            <span className="w-28 ml-10 text-center">Fecha Terminación</span>
                        </div>
                    </div>

                    <div className="space-y-2 mb-3">
                        {AISLAMIENTOS.map((item) => {
                            const fila = aislamientosState[item.value] ?? {
                                activa: false,
                                inicio: '',
                                fin: '',
                            };
                            return (
                                <div
                                    key={item.value}
                                    className="flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-1"
                                >
                                    <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            id={item.idChk}
                                            name="aislamientos[]"
                                            value={item.value}
                                            checked={fila.activa}
                                            onChange={(e) =>
                                                handleToggleAislamiento(item.value, e.target.checked)
                                            }
                                            className="chk-aislamiento w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                        <span>{item.label}</span>
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="date"
                                            id={item.idIni}
                                            name={item.nameIni}
                                            value={fila.inicio}
                                            disabled={!fila.activa}
                                            onChange={(e) =>
                                                handleFechaAislamiento(item.value, 'inicio', e.target.value)
                                            }
                                            className="w-full max-w-[135px] pl-8 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded-lg text-slate-600 disabled:bg-slate-50 disabled:opacity-30 focus:outline-none focus:border-blue-500 transition"
                                        />
                                        <input
                                            type="date"
                                            id={item.idFin}
                                            name={item.nameFin}
                                            value={fila.fin}
                                            disabled={!fila.activa}
                                            onChange={(e) =>
                                                handleFechaAislamiento(item.value, 'fin', e.target.value)
                                            }
                                            className="w-full max-w-[135px] pl-8 px-2 py-0.5 text-[11px] bg-white border border-slate-200 rounded-lg text-slate-600 disabled:bg-slate-50 disabled:opacity-30 focus:outline-none focus:border-blue-500 transition"
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Campo Germen con sugerencias clínicas */}
                    <div className="flex items-center gap-2.5">
                        <label
                            htmlFor="germenAislamiento"
                            className="text-xs font-semibold text-slate-700 shrink-0"
                        >
                            Germen:
                        </label>
                        <input
                            type="text"
                            id="germenAislamiento"
                            name="germenAislamiento"
                            value={germenAislamiento}
                            onChange={(e) => setGermenAislamiento(e.target.value)}
                            list="listaGermenesClinicos"
                            placeholder="Escribir..."
                            className="w-44 sm:w-64 px-2 py-1 text-xs bg-slate-50/70 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                        />
                        <datalist id="listaGermenesClinicos">
                            {GERMENES_SUGERIDOS.map((germen) => (
                                <option key={germen} value={germen} />
                            ))}
                        </datalist>
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* 2. HERIDA EN */}
                <div>
                    <label
                        htmlFor="ubicacionHerida"
                        className="uppercase block text-sm font-extrabold text-blue-900/90 mb-2 -mt-2"
                    >
                        Herida en:
                    </label>
                    <input
                        type="text"
                        id="ubicacionHerida"
                        name="ubicacionHerida"
                        value={ubicacionHerida}
                        onChange={(e) => setUbicacionHerida(e.target.value)}
                        placeholder="Ej: Herida quirúrgica en zona abdominal..."
                        className="w-full px-3.5 py-1.5 text-xs bg-slate-50/70 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
                    />
                </div>

                {/* 3. CURACIÓN */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <h3 className="uppercase text-sm font-extrabold text-blue-900/90">
                                Curación
                            </h3>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    id="switchCuracion"
                                    name="requiereCuracion"
                                    checked={requiereCuracion}
                                    onChange={(e) => handleToggleCuracion(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                            </label>
                        </div>
                        <span className="text-[10.5px] font-medium text-slate-400 pr-20 hidden sm:inline">
                            Fecha
                        </span>
                    </div>

                    <div
                        id="contenedorCuracion"
                        className={`space-y-2 transition-opacity ${
                            requiereCuracion ? '' : 'opacity-35 pointer-events-none'
                        }`}
                    >
                        {/* Fila Enfermería */}
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 border border-slate-200/70 rounded-xl px-2 py-1">
                            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    id="chkCuracionEnfermeria"
                                    name="curacionEnfermeria"
                                    checked={curacionEnfermeria}
                                    disabled={!requiereCuracion}
                                    onChange={(e) => handleToggleEnfermeria(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                                <span>Enfermería</span>
                            </label>
                            <input
                                ref={detalleEnfermeriaRef}
                                type="text"
                                id="detalleCuracionEnfermeria"
                                name="detalleCuracionEnfermeria"
                                value={detalleCuracionEnfermeria}
                                onChange={(e) => setDetalleCuracionEnfermeria(e.target.value)}
                                placeholder="Escribir..."
                                disabled={!requiereCuracion || !curacionEnfermeria}
                                className="w-40 px-2.5 py-1 text-[11px] text-center bg-white border border-slate-200 rounded-lg text-slate-600 disabled:bg-slate-50 focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>

                        {/* Fila Comité */}
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 border border-slate-200/70 rounded-xl px-2 py-1">
                            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    id="chkCuracionComite"
                                    name="curacionComite"
                                    checked={curacionComite}
                                    disabled={!requiereCuracion}
                                    onChange={(e) => handleToggleComite(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                                <span>Comité</span>
                            </label>
                            <input
                                ref={fechaComiteRef}
                                type="date"
                                id="fechaCuracionComite"
                                name="fechaCuracionComite"
                                value={fechaCuracionComite}
                                onChange={(e) => setFechaCuracionComite(e.target.value)}
                                disabled={!requiereCuracion || !curacionComite}
                                className="w-full max-w-[160px] pl-12 px-2 py-0.5 text-[11px] bg-white border border-slate-200 rounded-lg text-slate-600 disabled:bg-slate-50 disabled:opacity-60 focus:outline-none focus:border-blue-500 transition"
                            />
                        </div>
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