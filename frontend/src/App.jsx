import { useCallback, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import CabeceraPaciente from './components/CabeceraPaciente';
import TabPlanCuidados from './components/TabPlanCuidados';
import TabPlanCuidados2 from './components/TabPlanCuidados2';
import TabTarjetaMedicamentos from './components/TabTarjetaMedicamentos';
import ImprimirPlanCuidados from './components/ImprimirPlanCuidados';
import { abrirVentanaImpresion } from './services/abrirVentanaImpresion';
import { buscarPacientePorHc } from './services/pacienteService';

const PESTANAS = [
    { id: 'tab-plan-1', btnId: 'btn-tab-plan-1', label: 'Plan de cuidados', paddingX: 'px-5' },
    { id: 'tab-plan-2', btnId: 'btn-tab-plan-2', label: 'Plan de cuidados 2', paddingX: 'px-5' },
    { id: 'tab-tarjeta', btnId: 'btn-tab-tarjeta', label: 'Tarjeta de medicamentos', paddingX: 'px-5' },
];

const PACIENTE_DEMO_1002962934 = {
    historiaClinica: '1002962934',
    nombreCompleto: 'Camilo Sanchez Cruz',
    numeroIngreso: '3',
    cama: '20',
    procedencia: 'Popayán',
    edad: 25,
    fechaIngreso: '02/10/2026',
    especialidad: 'Urgencias',
    entidad: 'Nueva EPS',
    telefono: '3156167813',
    boletaEntregadaA: '',
    peso: '',
    diagnostico: '',
    medicamentos: [],
    interconsultas: [],
    examenes: [],
    tarjetasMedicamentos: {},
};

function formatearFechaDdMmAaaa(date) {
    const dia = String(date.getDate()).padStart(2, '0');
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const anio = date.getFullYear();
    return `${dia}/${mes}/${anio}`;
}

function normalizarMedicamentos(lista = []) {
    if (!Array.isArray(lista)) return [];
    return lista.map((med, i) => ({
        id: med?.id ?? `med-init-${i}`,
        fecha: med?.fechaIso ?? med?.fecha ?? '',
        nombre: med?.nombre ?? '',
        concentracion: med?.concentracion ?? '',
        dosis: med?.dosis ?? '',
        via: med?.via ?? 'V.O',
        hora: med?.hora ?? '8h',
        estado: med?.estado === 'SUSPENDIDO' ? 'SUSPENDIDO' : 'ACTIVO',
    }));
}

function normalizarInterconsultas(lista = []) {
    if (!Array.isArray(lista)) return [];
    return lista.map((inter, i) => ({
        id: inter?.id ?? `inter-init-${i}`,
        fecha: inter?.fecha ?? inter?.fechaIso ?? '',
        especialidad:
            inter?.especialidad ?? inter?.nombre ?? inter?.descripcion ?? inter?.titulo ?? '',
        estado: inter?.estado === 'REALIZADA' ? 'REALIZADA' : 'PENDIENTE',
    }));
}

function normalizarExamenes(lista = []) {
    if (!Array.isArray(lista)) return [];
    return lista.map((ex, i) => ({
        id: ex?.id ?? `ex-init-${i}`,
        fecha: ex?.fecha ?? ex?.fechaIso ?? '',
        descripcion:
            ex?.descripcion ?? ex?.nombre ?? ex?.laboratorio ?? ex?.examen ?? ex?.titulo ?? '',
    }));
}

function normalizarTarjetas(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return raw;
}

function clavePlan(hc, fecha) {
    const hcLimpia = String(hc ?? '').trim();
    const fechaLimpia = String(fecha ?? '').trim();
    if (!hcLimpia && !fechaLimpia) return '';
    return `${hcLimpia}-${fechaLimpia}`;
}

function leerPlanLocalStorage(clave) {
    if (!clave) return null;
    try {
        const raw = localStorage.getItem(`plan_cuidados_${clave}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
        return null;
    }
}

function guardarPlanLocalStorage(clave, plan) {
    if (!clave) return;
    try {
        localStorage.setItem(`plan_cuidados_${clave}`, JSON.stringify(plan ?? {}));
    } catch {
        // Ignorar errores de cuota o almacenamiento restringido
    }
}

function extraerPayloadImpresion(formDataOrPayload, payloadOpcional) {
    if (payloadOpcional && typeof payloadOpcional === 'object') {
        return payloadOpcional;
    }
    if (
        formDataOrPayload &&
        typeof formDataOrPayload === 'object' &&
        !(formDataOrPayload instanceof FormData)
    ) {
        return formDataOrPayload;
    }
    return {};
}

export default function App() {
    const fechasDisponibles = useMemo(() => {
        const hoy = new Date();
        return [0, 1, 2].map((diasAtras) => {
            const d = new Date(hoy);
            d.setDate(hoy.getDate() - diasAtras);
            return formatearFechaDdMmAaaa(d);
        });
    }, []);

    const [paciente, setPaciente] = useState(null);
    const [mensajeHcNoEncontrada, setMensajeHcNoEncontrada] = useState(null);
    const [cargandoHc, setCargandoHc] = useState(false);

    const [pestanaActiva, setPestanaActiva] = useState('tab-plan-1');
    const [fechaSeleccionada, setFechaSeleccionada] = useState(() => fechasDisponibles[0]);

    const [planesPorClave, setPlanesPorClave] = useState({});
    const [medicamentos, setMedicamentos] = useState([]);
    const [interconsultas, setInterconsultas] = useState([]);
    const [examenes, setExamenes] = useState([]);
    const [tarjetasMedicamentos, setTarjetasMedicamentos] = useState({});
    const [contadorTarjetas, setContadorTarjetas] = useState({ total: 0, texto: '0 tarjetas' });

    const [vistaImpresion, setVistaImpresion] = useState(null);

    const claveActual = clavePlan(paciente?.historiaClinica, fechaSeleccionada);

    const planActivo = useMemo(() => {
        if (claveActual && planesPorClave[claveActual]) {
            return planesPorClave[claveActual];
        }
        const desdeStorage = leerPlanLocalStorage(claveActual);
        if (desdeStorage) return desdeStorage;
        return paciente?.plan ?? {};
    }, [claveActual, planesPorClave, paciente?.plan]);

    const pacienteConPlan = useMemo(() => {
        if (!paciente) return null;
        return {
            ...paciente,
            plan: planActivo,
        };
    }, [paciente, planActivo]);

    const sincronizarAuxiliaresEnCache = useCallback(
        (nuevosMedicamentos, nuevasInterconsultas, nuevosExamenes) => {
            if (!claveActual) return;
            setPlanesPorClave((prev) => {
                const actual = prev[claveActual] ?? leerPlanLocalStorage(claveActual) ?? {};
                const combinado = {
                    ...actual,
                    ...(Array.isArray(nuevosMedicamentos) ? { medicamentos: nuevosMedicamentos } : {}),
                    ...(Array.isArray(nuevasInterconsultas) ? { interconsultas: nuevasInterconsultas } : {}),
                    ...(Array.isArray(nuevosExamenes) ? { examenes: nuevosExamenes } : {}),
                };
                guardarPlanLocalStorage(claveActual, combinado);
                return {
                    ...prev,
                    [claveActual]: combinado,
                };
            });
        },
        [claveActual]
    );

    const handleChangeMedicamentos = useCallback(
        (updater) => {
            setMedicamentos((prev) => {
                const siguiente = typeof updater === 'function' ? updater(prev) : updater;
                const normalizada = normalizarMedicamentos(siguiente);
                sincronizarAuxiliaresEnCache(normalizada, undefined, undefined);
                return normalizada;
            });
        },
        [sincronizarAuxiliaresEnCache]
    );

    const handleChangeInterconsultas = useCallback(
        (updater) => {
            setInterconsultas((prev) => {
                const siguiente = typeof updater === 'function' ? updater(prev) : updater;
                const normalizada = normalizarInterconsultas(siguiente);
                sincronizarAuxiliaresEnCache(undefined, normalizada, undefined);
                return normalizada;
            });
        },
        [sincronizarAuxiliaresEnCache]
    );

    const handleChangeExamenes = useCallback(
        (updater) => {
            setExamenes((prev) => {
                const siguiente = typeof updater === 'function' ? updater(prev) : updater;
                const normalizada = normalizarExamenes(siguiente);
                sincronizarAuxiliaresEnCache(undefined, undefined, normalizada);
                return normalizada;
            });
        },
        [sincronizarAuxiliaresEnCache]
    );

    function hidratarDatosPaciente(data) {
        if (!data || typeof data !== 'object') {
            setMensajeHcNoEncontrada('No se encontró historia clínica');
            return;
        }

        const claveHc = clavePlan(data.historiaClinica, fechaSeleccionada);
        const desdeStorage = leerPlanLocalStorage(claveHc) ?? {};
        const planInicial =
            data.plan && typeof data.plan === 'object'
                ? { ...desdeStorage, ...data.plan }
                : desdeStorage;

        if (claveHc) {
            setPlanesPorClave((prev) => ({
                ...prev,
                [claveHc]: {
                    ...(prev[claveHc] ?? {}),
                    ...planInicial,
                },
            }));
        }

        const medsIniciales =
            Array.isArray(data.medicamentos) && data.medicamentos.length > 0
                ? data.medicamentos
                : planInicial.medicamentos ?? [];
        const intersIniciales =
            Array.isArray(data.interconsultas) && data.interconsultas.length > 0
                ? data.interconsultas
                : planInicial.interconsultas ?? [];
        const exsIniciales =
            Array.isArray(data.examenes) && data.examenes.length > 0
                ? data.examenes
                : planInicial.examenes ?? [];

        setPaciente({ ...data, plan: planInicial });
        setMedicamentos(normalizarMedicamentos(medsIniciales));
        setInterconsultas(normalizarInterconsultas(intersIniciales));
        setExamenes(normalizarExamenes(exsIniciales));
        setTarjetasMedicamentos(normalizarTarjetas(data.tarjetasMedicamentos ?? data.tarjetas));
        setPestanaActiva('tab-plan-1');
    }

    async function handleBuscarHc(hcIngresada) {
        const cedula = String(hcIngresada ?? '').trim();
        if (!cedula) return;

        setMensajeHcNoEncontrada(null);
        setPaciente(null);
        setMedicamentos([]);
        setInterconsultas([]);
        setExamenes([]);
        setTarjetasMedicamentos({});
        setVistaImpresion(null);
        setCargandoHc(true);

        try {
            const data = await buscarPacientePorHc(cedula);
            hidratarDatosPaciente(data);
        } catch (err) {
            console.error(err);

            const status = err?.response?.status ?? err?.status;
            const rawMsg = String(
                err?.response?.data?.mensaje ??
                err?.response?.data?.message ??
                err?.message ??
                ''
            ).trim();

            if (cedula === '1002962934' && (!status || status >= 500)) {
                hidratarDatosPaciente({ ...PACIENTE_DEMO_1002962934 });
            } else if (
                status === 404 ||
                /no static resource|not found|no se encontr/i.test(rawMsg)
            ) {
                setMensajeHcNoEncontrada('No se encontró historia clínica');
            } else {
                setMensajeHcNoEncontrada(rawMsg || 'No se encontró historia clínica');
            }
        } finally {
            setCargandoHc(false);
        }
    }

    function handleActualizarCampos(camposActualizados) {
        setPaciente((prev) => (prev ? { ...prev, ...camposActualizados } : prev));
    }

    const handleGuardarPlan = useCallback(
        (formData, payloadOpcional) => {
            const hc = payloadOpcional?.historiaClinica ?? paciente?.historiaClinica ?? '';
            const fecha = payloadOpcional?.fechaPlan ?? fechaSeleccionada ?? '';
            const clave = clavePlan(hc, fecha);
            const planNuevo = payloadOpcional?.plan ?? {};

            if (clave) {
                setPlanesPorClave((prev) => {
                    const combinado = {
                        ...(prev[clave] ?? {}),
                        ...planNuevo,
                    };
                    guardarPlanLocalStorage(clave, combinado);
                    return {
                        ...prev,
                        [clave]: combinado,
                    };
                });
            }

            setPaciente((prev) =>
                prev
                    ? {
                        ...prev,
                        plan: {
                            ...(prev.plan ?? {}),
                            ...planNuevo,
                        },
                    }
                    : prev
            );

            const campos = formData instanceof FormData ? Object.fromEntries(formData.entries()) : {};
            console.log('Guardar plan:', {
                hc,
                fechaPlan: fecha,
                campos,
                payload: payloadOpcional,
            });
        },
        [paciente?.historiaClinica, fechaSeleccionada]
    );

    function handleGuardarPlan2(formData, payload) {
        const medsNorm = Array.isArray(payload?.medicamentos)
            ? normalizarMedicamentos(payload.medicamentos)
            : medicamentos;
        const intersNorm = Array.isArray(payload?.interconsultas)
            ? normalizarInterconsultas(payload.interconsultas)
            : interconsultas;
        const exsNorm = Array.isArray(payload?.examenes)
            ? normalizarExamenes(payload.examenes)
            : examenes;

        if (Array.isArray(payload?.medicamentos)) setMedicamentos(medsNorm);
        if (Array.isArray(payload?.interconsultas)) setInterconsultas(intersNorm);
        if (Array.isArray(payload?.examenes)) setExamenes(exsNorm);

        sincronizarAuxiliaresEnCache(medsNorm, intersNorm, exsNorm);

        const campos = formData instanceof FormData ? Object.fromEntries(formData.entries()) : {};
        console.log('Guardar plan 2:', {
            hc: paciente?.historiaClinica,
            fechaPlan: fechaSeleccionada,
            campos,
            payload,
        });
    }

    function abrirImpresionEnNuevaPestana(config) {
        const contenedorTemporal = document.createElement('div');
        const root = createRoot(contenedorTemporal);

        root.render(
            <ImprimirPlanCuidados
                modo={config.modo}
                paciente={config.paciente}
                fechaPlan={config.fechaPlan}
                plan={config.plan}
                medicamentos={config.medicamentos}
                interconsultas={config.interconsultas}
                examenes={config.examenes}
                tarjetas={config.tarjetas}
                soloHoja
            />
        );

        requestAnimationFrame(() => {
            const hoja = contenedorTemporal.querySelector('[data-hoja-impresion="true"]');
            const abierta = abrirVentanaImpresion({
                htmlHoja: hoja?.innerHTML ?? contenedorTemporal.innerHTML,
                titulo: `Impresión - ${config.paciente?.historiaClinica ?? ''}`,
                autoPrint: true,
            });

            root.unmount();

            if (!abierta) {
                setVistaImpresion(config);
            }
        });
    }

    function handleAbrirImpresionPlan(_formData, pacienteConPlanArg) {
        const pacienteBase = pacienteConPlanArg?.historiaClinica
            ? pacienteConPlanArg
            : pacienteConPlan ?? paciente;
        const fechaBase = pacienteConPlanArg?.fechaPlan ?? fechaSeleccionada;
        const claveBase = clavePlan(pacienteBase?.historiaClinica, fechaBase);
        const cacheBase = planesPorClave[claveBase] ?? leerPlanLocalStorage(claveBase) ?? {};

        abrirImpresionEnNuevaPestana({
            modo: 'plan',
            paciente: pacienteBase,
            fechaPlan: fechaBase,
            plan: pacienteConPlanArg?.plan ?? cacheBase ?? pacienteBase?.plan ?? {},
            medicamentos: medicamentos,
            interconsultas: interconsultas.length > 0 ? interconsultas : cacheBase.interconsultas ?? [],
            examenes: examenes.length > 0 ? examenes : cacheBase.examenes ?? [],
            tarjetas: tarjetasMedicamentos,
        });
    }

    function handleAbrirImpresionPlan2(formDataOrPayload, payloadOpcional) {
        const payload = extraerPayloadImpresion(formDataOrPayload, payloadOpcional);
        const intersEfectivas =
            Array.isArray(payload?.interconsultas) && payload.interconsultas.length > 0
                ? payload.interconsultas
                : interconsultas;
        const exsEfectivos =
            Array.isArray(payload?.examenes) && payload.examenes.length > 0
                ? payload.examenes
                : examenes;

        abrirImpresionEnNuevaPestana({
            modo: 'plan2',
            paciente: pacienteConPlan ?? paciente,
            fechaPlan: payload?.fechaPlan ?? fechaSeleccionada,
            medicamentos: payload?.medicamentos ?? medicamentos,
            interconsultas: intersEfectivas,
            examenes: exsEfectivos,
            tarjetas: payload?.tarjetas ?? tarjetasMedicamentos,
        });
    }

    function handleGuardarTarjeta(rowId, payloadTarjeta) {
        setTarjetasMedicamentos((prev) => ({
            ...prev,
            [rowId]: payloadTarjeta,
        }));
        console.log('Guardar tarjeta:', {
            hc: paciente?.historiaClinica,
            fechaPlan: fechaSeleccionada,
            rowId,
            payload: payloadTarjeta,
        });
    }

    function handleAbrirImpresionTarjetas(formDataOrPayload, payloadOpcional) {
        const payload = extraerPayloadImpresion(formDataOrPayload, payloadOpcional);
        const intersEfectivas =
            Array.isArray(payload?.interconsultas) && payload.interconsultas.length > 0
                ? payload.interconsultas
                : interconsultas;
        const exsEfectivos =
            Array.isArray(payload?.examenes) && payload.examenes.length > 0
                ? payload.examenes
                : examenes;

        abrirImpresionEnNuevaPestana({
            modo: 'tarjetas',
            paciente: pacienteConPlan ?? paciente,
            fechaPlan: payload?.fechaPlan ?? fechaSeleccionada,
            medicamentos: payload?.medicamentos ?? medicamentos,
            interconsultas: intersEfectivas,
            examenes: exsEfectivos,
            tarjetas: payload?.tarjetas ?? tarjetasMedicamentos,
        });
    }

    const handleCambioContadorTarjetas = useCallback((contador) => {
        if (contador && typeof contador === 'object') {
            setContadorTarjetas(contador);
        }
    }, []);

    return (
        <div className="bg-blue-400/5 text-slate-800 antialiased min-h-screen flex flex-col">
            <div className="no-print flex-1 flex flex-col">
                <header className="w-full bg-white border-b border-slate-200/80 px-6 pt-1">
                    <div className="flex justify-center">
                        <img
                            src="/images/logo-hospital.jpeg"
                            alt="Logo Hospital"
                            className="h-14 w-auto object-contain"
                        />
                    </div>
                </header>

                <CabeceraPaciente
                    paciente={pacienteConPlan}
                    cargando={cargandoHc}
                    onBuscarHc={handleBuscarHc}
                    onActualizarCampos={handleActualizarCampos}
                />

                {mensajeHcNoEncontrada && (
                    <div className="max-w-400 w-full mx-auto px-6">
                        <div
                            role="alert"
                            className="my-3 rounded-lg border border-[#fca5a5] bg-[#fee2e2] px-4 py-3 font-semibold text-[#991b1b]"
                        >
                            <span>{mensajeHcNoEncontrada}</span>
                        </div>
                    </div>
                )}

                {pacienteConPlan && (
                    <main className="flex-1 max-w-400 w-full mx-auto px-6 py-5 pt-4 ">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                            <nav
                                className="flex flex-wrap items-center gap-3"
                                role="tablist"
                                aria-label="Secciones del plan de cuidados"
                            >
                                {PESTANAS.map((tab) => {
                                    const activa = pestanaActiva === tab.id;
                                    const esTarjeta = tab.id === 'tab-tarjeta';
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            role="tab"
                                            id={tab.btnId}
                                            aria-selected={activa}
                                            aria-controls={`vista-${tab.id}`}
                                            onClick={() => setPestanaActiva(tab.id)}
                                            className={`tab-btn ${tab.paddingX} py-2.5 text-base font-semibold rounded-lg transition cursor-pointer inline-flex items-center gap-2 ${
                                                activa
                                                    ? 'bg-blue-900/90 text-white shadow-xs'
                                                    : 'text-slate-700 bg-transparent hover:text-blue-900/90'
                                            }`}
                                        >
                                            <span>{tab.label}</span>
                                            {esTarjeta && (
                                                <span
                                                    id="badgeTotalTarjetas"
                                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                                        activa
                                                            ? 'bg-white/20 text-white'
                                                            : 'bg-blue-100 text-blue-900'
                                                    }`}
                                                >
                                                    {contadorTarjetas.texto}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </nav>

                            <div className="flex items-center gap-2.5">
                                <label htmlFor="planDia" className="text-xs font-medium text-slate-500">
                                    Plan del día:
                                </label>
                                <div className="relative inline-flex items-center">
                                    <select
                                        id="planDia"
                                        name="fechaPlan"
                                        value={fechaSeleccionada}
                                        onChange={(e) => setFechaSeleccionada(e.target.value)}
                                        className="appearance-none bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs focus:outline-none focus:border-blue-500 cursor-pointer transition"
                                    >
                                        {fechasDisponibles.map((fecha) => (
                                            <option key={fecha} value={fecha}>
                                                {fecha}
                                            </option>
                                        ))}
                                    </select>
                                    <svg
                                        className="pointer-events-none absolute right-2.5 w-3.5 h-3.5 text-slate-400"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Siempre montado para conservar acordeones, badges y estado interno */}
                        <section
                            id="vista-tab-plan-1"
                            role="tabpanel"
                            aria-labelledby="btn-tab-plan-1"
                            hidden={pestanaActiva !== 'tab-plan-1'}
                            className={`vista-pestana ${pestanaActiva === 'tab-plan-1' ? 'block' : 'hidden'}`}
                        >
                            <TabPlanCuidados
                                paciente={pacienteConPlan}
                                fechaSeleccionada={fechaSeleccionada}
                                onGuardarPlan={handleGuardarPlan}
                                onAbrirImpresion={handleAbrirImpresionPlan}
                            />
                        </section>

                        <section
                            id="vista-tab-plan-2"
                            role="tabpanel"
                            aria-labelledby="btn-tab-plan-2"
                            hidden={pestanaActiva !== 'tab-plan-2'}
                            className={`vista-pestana ${pestanaActiva === 'tab-plan-2' ? 'block' : 'hidden'}`}
                        >
                            <TabPlanCuidados2
                                paciente={pacienteConPlan}
                                fechaSeleccionada={fechaSeleccionada}
                                medicamentos={medicamentos}
                                onChangeMedicamentos={handleChangeMedicamentos}
                                interconsultasIniciales={interconsultas}
                                examenesIniciales={examenes}
                                onChangeInterconsultas={handleChangeInterconsultas}
                                onChangeExamenes={handleChangeExamenes}
                                onGuardarPlan2={handleGuardarPlan2}
                                onAbrirImpresion={handleAbrirImpresionPlan2}
                            />
                        </section>

                        <section
                            id="vista-tab-tarjeta"
                            role="tabpanel"
                            aria-labelledby="btn-tab-tarjeta"
                            hidden={pestanaActiva !== 'tab-tarjeta'}
                            className={`vista-pestana ${pestanaActiva === 'tab-tarjeta' ? 'block' : 'hidden'}`}
                        >
                            <TabTarjetaMedicamentos
                                paciente={pacienteConPlan}
                                fechaSeleccionada={fechaSeleccionada}
                                medicamentos={medicamentos}
                                onChangeMedicamentos={handleChangeMedicamentos}
                                interconsultas={interconsultas}
                                examenes={examenes}
                                tarjetasIniciales={tarjetasMedicamentos}
                                onCambioContador={handleCambioContadorTarjetas}
                                onGuardarTarjeta={handleGuardarTarjeta}
                                onAbrirImpresion={handleAbrirImpresionTarjetas}
                            />
                        </section>
                    </main>
                )}
            </div>

            {vistaImpresion && (
                <ImprimirPlanCuidados
                    modo={vistaImpresion.modo}
                    paciente={vistaImpresion.paciente}
                    fechaPlan={vistaImpresion.fechaPlan}
                    plan={vistaImpresion.plan}
                    medicamentos={vistaImpresion.medicamentos}
                    interconsultas={vistaImpresion.interconsultas}
                    examenes={vistaImpresion.examenes}
                    tarjetas={vistaImpresion.tarjetas}
                    onCerrar={() => setVistaImpresion(null)}
                />
            )}
        </div>
    );
}