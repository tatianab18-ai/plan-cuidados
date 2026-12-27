import { useEffect, useRef, useState } from 'react';

const SONDAS = [
    { value: 'SGT', idChk: 'chkSondaSGT', idIns: 'insSGT', idCam: 'camSGT', nameIns: 'fechaInsercionSGT', nameCam: 'fechaCambioSGT' },
    { value: 'SOY', idChk: 'chkSondaSOY', idIns: 'insSOY', idCam: 'camSOY', nameIns: 'fechaInsercionSOY', nameCam: 'fechaCambioSOY' },
    { value: 'SNY', idChk: 'chkSondaSNY', idIns: 'insSNY', idCam: 'camSNY', nameIns: 'fechaInsercionSNY', nameCam: 'fechaCambioSNY' },
    { value: 'SGN', idChk: 'chkSondaSGN', idIns: 'insSGN', idCam: 'camSGN', nameIns: 'fechaInsercionSGN', nameCam: 'fechaCambioSGN' },
    { value: 'SOG', idChk: 'chkSondaSOG', idIns: 'insSOG', idCam: 'camSOG', nameIns: 'fechaInsercionSOG', nameCam: 'fechaCambioSOG' },
];

const HORAS_CATETERISMO = ['8', '10', '12', '14', '16', '18', '20', '22', '24', '2', '4', '6'];

const OPCIONES_CATETERISMO = [
    { value: '2h', label: '2 horas' },
    { value: '4h', label: '4 horas' },
    { value: '6h', label: '6 horas' },
    { value: '8h', label: '8 horas' },
    { value: '12h', label: '12 horas' },
    { value: '24h', label: '24 horas' },
];

const DRENES = ['Cráneo', 'Tórax', 'Abdominal', 'Nefrostomía'];

const ACCESOS_VENOSOS = [
    { value: 'Vena perif. 1', label: 'Vena perif. 1', idChk: 'chkAccesoVP1', idIni: 'iniVP1', idCam: 'camVP1', nameIni: 'fechaInicioVP1', nameCam: 'fechaCambioVP1' },
    { value: 'Vena perif. 2', label: 'Vena perif. 2', idChk: 'chkAccesoVP2', idIni: 'iniVP2', idCam: 'camVP2', nameIni: 'fechaInicioVP2', nameCam: 'fechaCambioVP2' },
    { value: 'Vena perif. 3', label: 'Vena perif. 3', idChk: 'chkAccesoVP3', idIni: 'iniVP3', idCam: 'camVP3', nameIni: 'fechaInicioVP3', nameCam: 'fechaCambioVP3' },
    { value: 'Vena perif. 4', label: 'Vena perif. 4', idChk: 'chkAccesoVP4', idIni: 'iniVP4', idCam: 'camVP4', nameIni: 'fechaInicioVP4', nameCam: 'fechaCambioVP4' },
    { value: 'CVC', label: 'CVC', idChk: 'chkAccesoCVC', idIni: 'iniCVC', idCam: 'camCVC', nameIni: 'fechaInicioCVC', nameCam: 'fechaCambioCVC' },
    { value: 'PICC', label: 'PICC', idChk: 'chkAccesoPICC', idIni: 'iniPICC', idCam: 'camPICC', nameIni: 'fechaInicioPICC', nameCam: 'fechaCambioPICC' },
    { value: 'C.Implante', label: 'C.Implante', idChk: 'chkAccesoImplante', idIni: 'iniImplante', idCam: 'camImplante', nameIni: 'fechaInicioImplante', nameCam: 'fechaCambioImplante' },
];

function crearEstadoFilas(catalogo, detallePrevio, listaPrevia, campoA, campoB) {
    const estado = {};
    for (const item of catalogo) {
        const prev = detallePrevio?.[item.value];
        const activa = Boolean(prev?.activa) || Boolean(listaPrevia?.includes(item.value));
        estado[item.value] = {
            activa,
            [campoA]: activa ? prev?.[campoA] ?? '' : '',
            [campoB]: activa ? prev?.[campoB] ?? '' : '',
        };
    }
    return estado;
}

export default function ModuloCuidados({
                                           clavePacienteFecha = '',
                                           planInicial,
                                           onCambioEstado,
                                           onCambioDatos,
                                           onChange,
                                           onGuardar,
                                       }) {
    const contenedorRef = useRef(null);

    const planInicialRef = useRef(planInicial);
    planInicialRef.current = planInicial;

    const [sondasState, setSondasState] = useState(() =>
        crearEstadoFilas(SONDAS, planInicial?.sondasDetalle, planInicial?.sondas, 'insercion', 'cambio')
    );

    const [tieneSondaVesical, setTieneSondaVesical] = useState(
        Boolean(planInicial?.tieneSondaVesical)
    );
    const [fechaCambioSondaVesical, setFechaCambioSondaVesical] = useState(
        planInicial?.fechaCambioSondaVesical ?? ''
    );
    const [irrigacionSondaVesical, setIrrigacionSondaVesical] = useState(
        planInicial?.irrigacionSondaVesical ?? ''
    );
    const [frecuenciaCateterismo, setFrecuenciaCateterismo] = useState(
        planInicial?.frecuenciaCateterismo ?? ''
    );
    const [horasCateterismo, setHorasCateterismo] = useState(
        planInicial?.horasCateterismo ?? []
    );

    const [drenes, setDrenes] = useState(planInicial?.drenes ?? []);

    const [accesosState, setAccesosState] = useState(() =>
        crearEstadoFilas(
            ACCESOS_VENOSOS,
            planInicial?.accesosDetalle,
            planInicial?.accesosVenosos,
            'inicio',
            'cambio'
        )
    );

    // Rehidratar solo cuando cambie la clave paciente-fecha
    const clavePreviaRef = useRef(clavePacienteFecha);
    useEffect(() => {
        if (clavePreviaRef.current === clavePacienteFecha) return;
        clavePreviaRef.current = clavePacienteFecha;

        const base = planInicialRef.current ?? {};
        setSondasState(
            crearEstadoFilas(SONDAS, base?.sondasDetalle, base?.sondas, 'insercion', 'cambio')
        );
        setTieneSondaVesical(Boolean(base?.tieneSondaVesical));
        setFechaCambioSondaVesical(base?.fechaCambioSondaVesical ?? '');
        setIrrigacionSondaVesical(base?.irrigacionSondaVesical ?? '');
        setFrecuenciaCateterismo(base?.frecuenciaCateterismo ?? '');
        setHorasCateterismo(base?.horasCateterismo ?? []);
        setDrenes(base?.drenes ?? []);
        setAccesosState(
            crearEstadoFilas(
                ACCESOS_VENOSOS,
                base?.accesosDetalle,
                base?.accesosVenosos,
                'inicio',
                'cambio'
            )
        );
    }, [clavePacienteFecha]);

    function construirPayloadCuidados() {
        const sondasActivas = SONDAS.filter((s) => sondasState[s.value]?.activa).map((s) => s.value);
        const accesosActivos = ACCESOS_VENOSOS.filter((a) => accesosState[a.value]?.activa).map(
            (a) => a.value
        );

        const sondasTexto = sondasActivas
            .map((tipo) => {
                const det = sondasState[tipo];
                const fechas = [
                    det?.insercion ? `ins: ${det.insercion}` : '',
                    det?.cambio ? `cam: ${det.cambio}` : '',
                ]
                    .filter(Boolean)
                    .join(', ');
                return fechas ? `${tipo} (${fechas})` : tipo;
            })
            .join(' · ');

        const partesVesical = [];
        if (tieneSondaVesical) {
            partesVesical.push('Sonda vesical');
            if (fechaCambioSondaVesical) partesVesical.push(`Cambio: ${fechaCambioSondaVesical}`);
            if (irrigacionSondaVesical.trim()) {
                partesVesical.push(`Irrigación: ${irrigacionSondaVesical.trim()}`);
            }
        }
        if (frecuenciaCateterismo) {
            partesVesical.push(`Cateterismo c/${frecuenciaCateterismo}`);
        }
        if (horasCateterismo.length > 0) {
            partesVesical.push(`Horas: ${horasCateterismo.join(', ')}`);
        }

        const drenesTexto = drenes.join(', ');

        const accesosVenososTexto = accesosActivos
            .map((tipo) => {
                const det = accesosState[tipo];
                const fechas = [
                    det?.inicio ? `ini: ${det.inicio}` : '',
                    det?.cambio ? `cam: ${det.cambio}` : '',
                ]
                    .filter(Boolean)
                    .join(', ');
                return fechas ? `${tipo} (${fechas})` : tipo;
            })
            .join(' · ');

        return {
            sondas: sondasActivas,
            sondasDetalle: sondasState,
            tieneSondaVesical,
            fechaCambioSondaVesical,
            irrigacionSondaVesical,
            frecuenciaCateterismo,
            horasCateterismo,
            drenes,
            accesosVenosos: accesosActivos,
            accesosDetalle: accesosState,
            // Claves normalizadas para TabPlanCuidados e impresión
            sondasTexto,
            sondaVesicalTexto: partesVesical.join(' · '),
            drenesTexto,
            accesosVenososTexto,
        };
    }

    const payloadRef = useRef(construirPayloadCuidados);
    payloadRef.current = construirPayloadCuidados;

    const onCambioDatosRef = useRef(onCambioDatos);
    const onChangeRef = useRef(onChange);
    onCambioDatosRef.current = onCambioDatos;
    onChangeRef.current = onChange;

    const firmaPreviaRef = useRef('');

    // Sincronizar resumen del Acordeón 4 y planAcumulado en tiempo real
    useEffect(() => {
        const sondasActivas = SONDAS.filter((s) => sondasState[s.value]?.activa).map((s) => s.value);
        const accesosActivos = ACCESOS_VENOSOS.filter((a) => accesosState[a.value]?.activa).map(
            (a) => a.value
        );

        const partes = [];
        if (sondasActivas.length > 0) {
            partes.push(`Sondas: ${sondasActivas.join(', ')}`);
        }
        if (tieneSondaVesical) {
            partes.push('Sonda vesical');
        }
        if (frecuenciaCateterismo) {
            partes.push(`Cateterismo ${frecuenciaCateterismo}`);
        }
        if (drenes.length > 0) {
            partes.push(`Drenes: ${drenes.join(', ')}`);
        }
        if (accesosActivos.length > 0) {
            partes.push(`Accesos: ${accesosActivos.length}`);
        }

        const totalActivos =
            sondasActivas.length +
            (tieneSondaVesical ? 1 : 0) +
            drenes.length +
            accesosActivos.length;

        onCambioEstado?.({
            totalActivos,
            textoBadge: partes.join(' | '),
            partes,
        });

        const payload = payloadRef.current();
        const firma = JSON.stringify(payload);
        if (firma !== firmaPreviaRef.current) {
            firmaPreviaRef.current = firma;
            onCambioDatosRef.current?.(payload);
            onChangeRef.current?.(payload);
        }
    }, [
        sondasState,
        tieneSondaVesical,
        fechaCambioSondaVesical,
        irrigacionSondaVesical,
        frecuenciaCateterismo,
        horasCateterismo,
        drenes,
        accesosState,
        onCambioEstado,
    ]);

    function toggleSonda(valor, checked) {
        setSondasState((prev) => ({
            ...prev,
            [valor]: {
                activa: checked,
                insercion: checked ? prev[valor]?.insercion ?? '' : '',
                cambio: checked ? prev[valor]?.cambio ?? '' : '',
            },
        }));
    }

    function handleFechaSonda(valor, campo, fecha) {
        setSondasState((prev) => ({
            ...prev,
            [valor]: {
                ...prev[valor],
                [campo]: fecha,
            },
        }));
    }

    function handleToggleSondaVesical(checked) {
        setTieneSondaVesical(checked);
        if (!checked) {
            setFechaCambioSondaVesical('');
            setIrrigacionSondaVesical('');
        }
    }

    function toggleHoraCateterismo(hora) {
        setHorasCateterismo((prev) =>
            prev.includes(hora) ? prev.filter((item) => item !== hora) : [...prev, hora]
        );
    }

    function toggleDren(valor) {
        setDrenes((prev) =>
            prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
        );
    }

    function toggleAcceso(valor, checked) {
        setAccesosState((prev) => ({
            ...prev,
            [valor]: {
                activa: checked,
                inicio: checked ? prev[valor]?.inicio ?? '' : '',
                cambio: checked ? prev[valor]?.cambio ?? '' : '',
            },
        }));
    }

    function handleFechaAcceso(valor, campo, fecha) {
        setAccesosState((prev) => ({
            ...prev,
            [valor]: {
                ...prev[valor],
                [campo]: fecha,
            },
        }));
    }

    function handleGuardarClick(e) {
        const formEl = e.currentTarget.closest('form');
        const formData = formEl ? new FormData(formEl) : new FormData();
        onGuardar?.(formData, construirPayloadCuidados());
    }

    return (
        <div
            id="contenido-cuidados"
            ref={contenedorRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
        >
            {/* ===================================================================== */}
            {/* COLUMNA IZQUIERDA (6 cols): Cuidado sonda + Cuidados con sonda vesical */}
            {/* ===================================================================== */}
            <div className="lg:col-span-6 flex flex-col gap-4">
                {/* TARJETA 1: Cuidado sonda */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 pt-4 pb-4 shadow-2xs">
                    <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mb-2 -mt-1">
                        Cuidado sonda
                    </h3>

                    {/* Encabezados de tabla */}
                    <div className="grid grid-cols-12 gap-2 px-3 mb-1.5 text-[9.5px] font-bold tracking-wider text-slate-400 uppercase">
                        <div className="col-span-4">Tipo Sonda</div>
                        <div className="col-span-4 text-center">Fecha Inserción</div>
                        <div className="col-span-4 text-center">Fecha Cambio</div>
                    </div>

                    {/* Filas de sondas */}
                    <div className="space-y-2">
                        {SONDAS.map((sonda) => {
                            const fila = sondasState[sonda.value] ?? {
                                activa: false,
                                insercion: '',
                                cambio: '',
                            };
                            return (
                                <div
                                    key={sonda.value}
                                    className="fila-dispositivo grid grid-cols-12 gap-2 items-center bg-slate-50/70 border border-slate-200/70 rounded-lg px-3.5 py-1"
                                >
                                    <label className="col-span-4 flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none py-1.5">
                                        <input
                                            type="checkbox"
                                            id={sonda.idChk}
                                            name="sondas[]"
                                            value={sonda.value}
                                            checked={fila.activa}
                                            onChange={(e) => toggleSonda(sonda.value, e.target.checked)}
                                            className="chk-sonda w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                        <span>{sonda.value}</span>
                                    </label>
                                    <div className="col-span-4 flex justify-center">
                                        <input
                                            type="date"
                                            id={sonda.idIns}
                                            name={sonda.nameIns}
                                            value={fila.insercion}
                                            disabled={!fila.activa}
                                            onChange={(e) =>
                                                handleFechaSonda(sonda.value, 'insercion', e.target.value)
                                            }
                                            className={`w-full max-w-[140px] pl-8 px-2 py-0.5 text-[11px] border border-slate-200 rounded-lg text-slate-600 focus:outline-none focus:border-blue-500 transition ${
                                                fila.activa
                                                    ? 'bg-white'
                                                    : 'bg-slate-100 opacity-50 cursor-not-allowed'
                                            }`}
                                        />
                                    </div>
                                    <div className="col-span-4 flex justify-center">
                                        <input
                                            type="date"
                                            id={sonda.idCam}
                                            name={sonda.nameCam}
                                            value={fila.cambio}
                                            disabled={!fila.activa}
                                            onChange={(e) =>
                                                handleFechaSonda(sonda.value, 'cambio', e.target.value)
                                            }
                                            className={`w-full max-w-[140px] pl-8 px-2 py-0.5 text-[11px] border border-slate-200 rounded-lg text-slate-600 focus:outline-none focus:border-blue-500 transition ${
                                                fila.activa
                                                    ? 'bg-white'
                                                    : 'bg-slate-100 opacity-50 cursor-not-allowed'
                                            }`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* TARJETA 2: Cuidados con sonda vesical */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col gap-3.5">
                    {/* Cabecera: Título + Switch | Fecha cambio */}
                    <div className="flex flex-wrap items-center justify-between -mt-4 -mb-2">
                        <div className="flex items-center gap-2">
                            <h3 className="uppercase text-sm font-extrabold text-blue-900/90">
                                Cuidados con sonda vesical
                            </h3>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    id="switchSondaVesical"
                                    name="tieneSondaVesical"
                                    checked={tieneSondaVesical}
                                    onChange={(e) => handleToggleSondaVesical(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                            </label>
                        </div>

                        <div className="flex items-center gap-2 mt-2">
                            <span className="text-[10.5px] text-slate-400">Fecha cambio:</span>
                            <input
                                type="date"
                                id="fechaCambioVesical"
                                name="fechaCambioSondaVesical"
                                value={fechaCambioSondaVesical}
                                disabled={!tieneSondaVesical}
                                onChange={(e) => setFechaCambioSondaVesical(e.target.value)}
                                className={`w-full max-w-[140px] pl-8 px-2 py-0.5 text-[11px] border border-slate-200 rounded-lg text-slate-600 focus:outline-none focus:border-blue-500 transition ${
                                    tieneSondaVesical
                                        ? 'bg-white'
                                        : 'bg-slate-100 opacity-50 cursor-not-allowed'
                                }`}
                            />
                        </div>
                    </div>

                    {/* Irrigación de sonda vesical con */}
                    <div>
                        <label
                            htmlFor="irrigacionVesical"
                            className="block text-[11px] font-medium text-slate-500 mb-1"
                        >
                            Irrigación de sonda vesical con:
                        </label>
                        <input
                            type="text"
                            id="irrigacionVesical"
                            name="irrigacionSondaVesical"
                            value={irrigacionSondaVesical}
                            onChange={(e) => setIrrigacionSondaVesical(e.target.value)}
                            placeholder="Ej: Solución salina"
                            disabled={!tieneSondaVesical}
                            className={`w-full h-8 px-3.5 text-xs border border-slate-200/80 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition ${
                                tieneSondaVesical
                                    ? 'bg-white'
                                    : 'bg-slate-100 opacity-50 cursor-not-allowed'
                            }`}
                        />
                    </div>

                    {/* Fila inferior: Realizar cateterismo vesical cada | Horas de aplicación / administración */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end -mt-2 ">
                        <div className="sm:col-span-4">
                            <label
                                htmlFor="frecuenciaCateterismo"
                                className="block text-[11px] font-medium text-slate-500 mb-1"
                            >
                                Realizar cateterismo vesical cada:
                            </label>
                            <div className="relative">
                                <select
                                    id="frecuenciaCateterismo"
                                    name="frecuenciaCateterismo"
                                    value={frecuenciaCateterismo}
                                    onChange={(e) => setFrecuenciaCateterismo(e.target.value)}
                                    className="w-full appearance-none px-2 h-8 pr-7 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition cursor-pointer"
                                >
                                    <option value="">Seleccionar hora</option>
                                    {OPCIONES_CATETERISMO.map((op) => (
                                        <option key={op.value} value={op.value}>
                                            {op.label}
                                        </option>
                                    ))}
                                </select>
                                <svg
                                    className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>

                        {/* Pastilla de horas: 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 | 2 | 4 | 6 */}
                        <div className="sm:col-span-8">
                            <span className="block text-[11px] font-medium text-slate-500 mb-1">
                                Horas de aplicación / administración
                            </span>
                            <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-1.5 py-1 divide-x divide-slate-200/80 overflow-x-auto">
                                {HORAS_CATETERISMO.map((hora) => (
                                    <label
                                        key={hora}
                                        className="flex-1 flex justify-center px-0.5 cursor-pointer select-none"
                                    >
                                        <input
                                            type="checkbox"
                                            name="horasCateterismo[]"
                                            value={hora}
                                            checked={horasCateterismo.includes(hora)}
                                            onChange={() => toggleHoraCateterismo(hora)}
                                            className="peer sr-only"
                                        />
                                        <span className="w-6 h-6 rounded-md flex items-center justify-center text-[10.5px] font-medium text-slate-600 hover:bg-slate-100 peer-checked:bg-blue-600 peer-checked:text-white peer-checked:font-bold transition">
                                            {hora}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================================================================== */}
            {/* COLUMNA DERECHA (6 cols): Cuidados con dren + Cuidado acceso venoso   */}
            {/* ===================================================================== */}
            <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col gap-3">
                {/* 1. SECCIÓN CUIDADOS CON DREN */}
                <div>
                    <h3 className="uppercase text-sm font-extrabold text-blue-900/90 mb-3 -mt-2">
                        Cuidados con dren:
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {DRENES.map((dren) => (
                            <label key={dren} className="cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    name="drenes[]"
                                    value={dren}
                                    checked={drenes.includes(dren)}
                                    onChange={() => toggleDren(dren)}
                                    className="peer sr-only"
                                />
                                <div className="w-full py-1.5 px-3 text-center text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 peer-checked:bg-blue-50 peer-checked:border-blue-500 peer-checked:text-blue-700 peer-checked:font-semibold transition">
                                    {dren}
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* 2. SECCIÓN CUIDADO ACCESO VENOSO */}
                <div>
                    <div className="grid grid-cols-12 gap-2 items-center mb-1">
                        <h3 className="col-span-5 text-sm font-extrabold text-blue-900/90 uppercase">
                            Cuidado acceso venoso
                        </h3>
                        <div className="col-span-3 text-center text-[9.5px] font-bold tracking-wider text-slate-400 uppercase">
                            Fecha Inicio
                        </div>
                        <div className="col-span-4 text-center text-[9.5px] font-bold tracking-wider text-slate-400 uppercase">
                            Fecha Cambio/Curación
                        </div>
                    </div>

                    <div className="space-y-2">
                        {ACCESOS_VENOSOS.map((acceso) => {
                            const fila = accesosState[acceso.value] ?? {
                                activa: false,
                                inicio: '',
                                cambio: '',
                            };
                            return (
                                <div
                                    key={acceso.value}
                                    className="fila-dispositivo grid grid-cols-12 gap-2 items-center bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-1.5"
                                >
                                    <label className="col-span-5 flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            id={acceso.idChk}
                                            name="accesosVenosos[]"
                                            value={acceso.value}
                                            checked={fila.activa}
                                            onChange={(e) => toggleAcceso(acceso.value, e.target.checked)}
                                            className="chk-acceso w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                        <span>{acceso.label}</span>
                                    </label>
                                    <div className="col-span-3 flex justify-center">
                                        <input
                                            type="date"
                                            id={acceso.idIni}
                                            name={acceso.nameIni}
                                            value={fila.inicio}
                                            disabled={!fila.activa}
                                            onChange={(e) =>
                                                handleFechaAcceso(acceso.value, 'inicio', e.target.value)
                                            }
                                            className={`w-full max-w-[140px] pl-8 px-2 py-0.5 text-[11px] border border-slate-200 rounded-lg text-slate-600 focus:outline-none focus:border-blue-500 transition ${
                                                fila.activa
                                                    ? 'bg-white'
                                                    : 'bg-slate-100 opacity-50 cursor-not-allowed'
                                            }`}
                                        />
                                    </div>
                                    <div className="col-span-4 flex justify-center">
                                        <input
                                            type="date"
                                            id={acceso.idCam}
                                            name={acceso.nameCam}
                                            value={fila.cambio}
                                            disabled={!fila.activa}
                                            onChange={(e) =>
                                                handleFechaAcceso(acceso.value, 'cambio', e.target.value)
                                            }
                                            className={`w-full max-w-[140px] pl-8 px-2 py-0.5 text-[11px] border border-slate-200 rounded-lg text-slate-600 focus:outline-none focus:border-blue-500 transition ${
                                                fila.activa
                                                    ? 'bg-white'
                                                    : 'bg-slate-100 opacity-50 cursor-not-allowed'
                                            }`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Botón Inferior a la Derecha */}
            <div className="lg:col-span-12 flex justify-end w-full">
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