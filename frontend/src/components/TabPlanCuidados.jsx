import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import ModuloDominios from './ModuloDominios';
import ModuloDietas from './ModuloDietas';
import ModuloSeguridad from './ModuloSeguridad';
import ModuloCuidados from './ModuloCuidados';

function textoLimpio(v) {
    return typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim();
}

function aListaTexto(valor) {
    if (!valor) return [];
    if (Array.isArray(valor)) {
        return valor
            .map((item) => {
                if (typeof item === 'string') return item.trim();
                if (item && typeof item === 'object') {
                    return String(item.label ?? item.nombre ?? item.titulo ?? item.valor ?? '').trim();
                }
                return '';
            })
            .filter(Boolean);
    }
    if (typeof valor === 'string') {
        return valor
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }
    return [];
}

function normalizarPlan(payload = {}, actual = {}) {
    const p = payload ?? {};
    const dominiosArr = aListaTexto(p.dominios ?? p.dominiosNanda ?? p.dominiosTags);
    const riesgosClinArr = aListaTexto(p.riesgosClinicos ?? p.riesgosClinicosTags);
    const riesgosIndArr = aListaTexto(p.riesgosIndividuales ?? p.riesgosPoblacionales);

    return {
        ...actual,
        ...p,
        dominios: dominiosArr.length ? dominiosArr : actual.dominios ?? [],
        dominiosTexto:
            textoLimpio(p.dominiosTexto) ||
            (dominiosArr.length ? dominiosArr.join(', ') : actual.dominiosTexto ?? ''),
        riesgosClinicos: riesgosClinArr.length ? riesgosClinArr : actual.riesgosClinicos ?? [],
        riesgosClinicosTexto:
            textoLimpio(p.riesgosClinicosTexto) ||
            (riesgosClinArr.length ? riesgosClinArr.join(', ') : actual.riesgosClinicosTexto ?? ''),
        riesgoPiel: textoLimpio(p.riesgoPiel ?? p.lesionesPiel) || actual.riesgoPiel || '',
        fechaRevisionPiel:
            textoLimpio(p.fechaRevisionPiel ?? p.fechaPiel) || actual.fechaRevisionPiel || '',
        riesgosIndividualesTexto:
            textoLimpio(p.riesgosIndividualesTexto) ||
            (riesgosIndArr.length ? riesgosIndArr.join(', ') : actual.riesgosIndividualesTexto ?? ''),
        comentarios:
            textoLimpio(p.comentarios ?? p.comentariosGenerales) || actual.comentarios || '',

        dietaIndicada: textoLimpio(p.dietaIndicada ?? p.dieta) || actual.dietaIndicada || '',
        tagsDieta:
            p.tagsDieta !== undefined
                ? aListaTexto(p.tagsDieta)
                : p.dietaTags !== undefined
                    ? aListaTexto(p.dietaTags)
                    : actual.tagsDieta ?? [],
        tipoDietaTexto:
            textoLimpio(p.tipoDietaTexto ?? p.tipoNutricion) || actual.tipoDietaTexto || '',
        frecuenciaTexto:
            textoLimpio(p.frecuenciaTexto ?? p.frecuenciaMonitoreo) || actual.frecuenciaTexto || '',
        oxigenoterapia:
            textoLimpio(p.oxigenoterapia ?? p.oxigeno) || actual.oxigenoterapia || '',
        vigilanciaTexto:
            textoLimpio(p.vigilanciaTexto ?? p.vigilancia) || actual.vigilanciaTexto || '',
        alertasVigilancia:
            p.alertasVigilancia !== undefined
                ? aListaTexto(p.alertasVigilancia)
                : actual.alertasVigilancia ?? [],
        terapias:
            p.terapias !== undefined
                ? aListaTexto(p.terapias)
                : p.terapiasSeleccionadas !== undefined
                    ? aListaTexto(p.terapiasSeleccionadas)
                    : actual.terapias ?? [],

        seguridadTags:
            p.seguridadTags !== undefined
                ? aListaTexto(p.seguridadTags)
                : p.seguridad !== undefined
                    ? aListaTexto(p.seguridad)
                    : actual.seguridadTags ?? [],
        movilizacionTags:
            p.movilizacionTags !== undefined
                ? aListaTexto(p.movilizacionTags)
                : p.movilizacion !== undefined
                    ? aListaTexto(p.movilizacion)
                    : actual.movilizacionTags ?? [],
        controlLiquidosTexto:
            textoLimpio(p.controlLiquidosTexto ?? p.controlLiquidos ?? p.liquidos) ||
            actual.controlLiquidosTexto ||
            '',
        aislamientoTexto:
            textoLimpio(p.aislamientoTexto ?? p.aislamiento ?? p.aislamientosDetalle) ||
            actual.aislamientoTexto ||
            '',
        heridaTexto:
            textoLimpio(p.heridaTexto ?? p.herida ?? p.curacion) || actual.heridaTexto || '',

        sondasTexto:
            textoLimpio(p.sondasTexto ?? p.sondas ?? p.sondasDetalle) || actual.sondasTexto || '',
        sondaVesicalTexto:
            textoLimpio(p.sondaVesicalTexto ?? p.sondaVesical) || actual.sondaVesicalTexto || '',
        drenesTexto: textoLimpio(p.drenesTexto ?? p.drenes) || actual.drenesTexto || '',
        accesosVenososTexto:
            textoLimpio(p.accesosVenososTexto ?? p.accesosVenosos ?? p.accesosDetalle) ||
            actual.accesosVenososTexto ||
            '',
    };
}

function textoSeguro(valor) {
    return textoLimpio(valor ?? '');
}

function recolectarPlanDesdeForm(formEl, base = {}) {
    const baseSegura = base && typeof base === 'object' ? base : {};
    if (!formEl) return { ...baseSegura };

    const next = { ...baseSegura };

    const leerChips = (selectores) => {
        const encontrados = [];
        selectores.forEach((sel) => {
            formEl.querySelectorAll(sel).forEach((el) => {
                const activo =
                    el.getAttribute('aria-pressed') === 'true' ||
                    el.dataset.selected === 'true' ||
                    el.dataset.activo === 'true';
                if (activo) {
                    const txt = textoSeguro(el.dataset.valor ?? el.textContent);
                    if (txt && !encontrados.includes(txt)) encontrados.push(txt);
                }
            });
        });
        return encontrados;
    };

    const gruposChips = [
        {
            clave: 'tagsDieta',
            selectores: ['[data-grupo="dieta"] button', '.chip-dieta', '[data-tag-dieta]'],
        },
        {
            clave: 'alertasVigilancia',
            selectores: ['[data-grupo="vigilancia"] button', '.chip-vigilancia', '[data-tag-vigilancia]'],
        },
        {
            clave: 'terapias',
            selectores: ['[data-grupo="terapia"] button', '.chip-terapia', '[data-tag-terapia]'],
        },
        {
            clave: 'seguridadTags',
            selectores: ['[data-grupo="seguridad"] button', '.chip-seguridad', '[data-tag-seguridad]'],
        },
        {
            clave: 'movilizacionTags',
            selectores: ['[data-grupo="movilizacion"] button', '.chip-movilizacion', '[data-tag-movilizacion]'],
        },
    ];

    gruposChips.forEach(({ clave, selectores }) => {
        const encontrados = leerChips(selectores);
        if (encontrados.length) {
            next[clave] = encontrados;
        }
    });

    const mapaCampos = {
        dominiosTexto: 'dominiosTexto',
        riesgosClinicosTexto: 'riesgosClinicosTexto',
        riesgoPiel: 'riesgoPiel',
        lesionesPiel: 'riesgoPiel',
        fechaRevisionPiel: 'fechaRevisionPiel',
        riesgosIndividualesTexto: 'riesgosIndividualesTexto',
        comentarios: 'comentarios',
        dietaIndicada: 'dietaIndicada',
        tipoDietaTexto: 'tipoDietaTexto',
        tipoNutricion: 'tipoDietaTexto',
        frecuenciaTexto: 'frecuenciaTexto',
        oxigenoterapia: 'oxigenoterapia',
        vigilanciaTexto: 'vigilanciaTexto',
        controlLiquidosTexto: 'controlLiquidosTexto',
        aislamientoTexto: 'aislamientoTexto',
        heridaTexto: 'heridaTexto',
        sondasTexto: 'sondasTexto',
        sondaVesicalTexto: 'sondaVesicalTexto',
        drenesTexto: 'drenesTexto',
        accesosVenososTexto: 'accesosVenososTexto',
    };

    const arraysPorClave = {};
    const radiosMarcados = {};

    formEl.querySelectorAll('input[name], select[name], textarea[name]').forEach((el) => {
        const rawName = el.getAttribute('name');
        if (!rawName || rawName === 'hc') return;

        const esArray = rawName.endsWith('[]');
        const keyBase = rawName.replace(/\[\]$/, '');
        const destino = mapaCampos[keyBase] ?? keyBase;

        if (el.type === 'checkbox') {
            if (el.checked) {
                const val = textoSeguro(el.value) || textoSeguro(el.dataset.label) || 'Sí';
                arraysPorClave[destino] = arraysPorClave[destino] ?? [];
                if (!arraysPorClave[destino].includes(val)) {
                    arraysPorClave[destino].push(val);
                }
            }
            return;
        }

        if (el.type === 'radio') {
            if (el.checked) {
                const val = textoSeguro(el.value) || textoSeguro(el.dataset.label);
                if (val) radiosMarcados[destino] = val;
            }
            return;
        }

        const val = textoSeguro(el.value);
        if (!val) return;

        if (esArray) {
            arraysPorClave[destino] = arraysPorClave[destino] ?? [];
            if (!arraysPorClave[destino].includes(val)) {
                arraysPorClave[destino].push(val);
            }
        } else {
            next[destino] = val;
        }
    });

    Object.entries(radiosMarcados).forEach(([destino, val]) => {
        next[destino] = val;
    });

    Object.entries(arraysPorClave).forEach(([destino, valores]) => {
        if (valores.length) {
            next[destino] = valores;
        }
    });

    return next;
}

export default function TabPlanCuidados({
                                            paciente,
                                            fechaSeleccionada,
                                            onGuardarPlan,
                                            onAbrirImpresion,
                                        }) {
    const formRef = useRef(null);

    // Acordeón exclusivo: solo uno abierto a la vez (o null para todos cerrados)
    const [acordeonAbierto, setAcordeonAbierto] = useState(null);

    const hcActual = paciente?.historiaClinica ?? '';
    const clavePacienteFecha = `${hcActual}-${fechaSeleccionada ?? ''}`;

    const planBaseRef = useRef(paciente?.plan ?? {});
    planBaseRef.current = paciente?.plan ?? {};

    const [planAcumulado, setPlanAcumulado] = useState(() =>
        normalizarPlan(paciente?.plan ?? {}, {})
    );

    const planAcumuladoRef = useRef(planAcumulado);
    planAcumuladoRef.current = planAcumulado;

    const [estadoDominios, setEstadoDominios] = useState({
        totalRiesgos: 0,
        textoBadge: '0 riesgos activos',
        esRiesgoPielAlto: false,
    });

    const [partesBadgeDietas, setPartesBadgeDietas] = useState([]);

    const [estadoSeguridad, setEstadoSeguridad] = useState({
        aislamientosActivos: [],
        textoAislamiento: '',
        tienePotasio: false,
        resumen: '',
    });

    const [estadoCuidados, setEstadoCuidados] = useState({
        totalActivos: 0,
        textoBadge: '',
        partes: [],
    });

    // Rehidratar SOLO cuando cambie de paciente o fecha del plan
    const clavePreviaRef = useRef(clavePacienteFecha);
    useEffect(() => {
        if (clavePreviaRef.current === clavePacienteFecha) return;
        clavePreviaRef.current = clavePacienteFecha;

        setPlanAcumulado(normalizarPlan(planBaseRef.current, {}));
        setAcordeonAbierto(null);
        setEstadoDominios({
            totalRiesgos: 0,
            textoBadge: '0 riesgos activos',
            esRiesgoPielAlto: false,
        });
        setPartesBadgeDietas([]);
        setEstadoSeguridad({
            aislamientosActivos: [],
            textoAislamiento: '',
            tienePotasio: false,
            resumen: '',
        });
        setEstadoCuidados({
            totalActivos: 0,
            textoBadge: '',
            partes: [],
        });
    }, [clavePacienteFecha]);

    const fusionarDatosModulo = useCallback((payload) => {
        if (!payload || typeof payload !== 'object') return;
        setPlanAcumulado((prev) => normalizarPlan(payload, prev));
    }, []);

    function toggleAcordeon(clave) {
        setAcordeonAbierto((prev) => (prev === clave ? null : clave));
    }

    const handleGuardarModulo = useCallback(
        (formDataOrPayload, payloadExtra) => {
            const payload =
                payloadExtra && typeof payloadExtra === 'object'
                    ? payloadExtra
                    : formDataOrPayload instanceof FormData
                        ? Object.fromEntries(formDataOrPayload.entries())
                        : formDataOrPayload ?? {};

            const planSiguiente = normalizarPlan(payload, planAcumuladoRef.current);
            setPlanAcumulado(planSiguiente);

            const fd = formDataOrPayload instanceof FormData ? formDataOrPayload : new FormData();
            onGuardarPlan?.(fd, {
                ...paciente,
                fechaPlan: fechaSeleccionada,
                plan: planSiguiente,
            });
        },
        [onGuardarPlan, paciente, fechaSeleccionada]
    );

    function handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const planActual = recolectarPlanDesdeForm(e.currentTarget, planAcumuladoRef.current);
        const planNormalizado = normalizarPlan(planActual, planAcumuladoRef.current);
        setPlanAcumulado(planNormalizado);
        onGuardarPlan?.(formData, {
            ...paciente,
            fechaPlan: fechaSeleccionada,
            plan: planNormalizado,
        });
    }

    function handleImprimir() {
        const formEl = formRef?.current ?? document.getElementById('form-plan-cuidados');
        const formData = formEl ? new FormData(formEl) : new FormData();
        const planDesdeDom = recolectarPlanDesdeForm(formEl, planAcumuladoRef.current);
        const planFinal = normalizarPlan(planDesdeDom, planAcumuladoRef.current);

        setPlanAcumulado(planFinal);
        onAbrirImpresion?.(formData, {
            ...paciente,
            fechaPlan: fechaSeleccionada,
            plan: planFinal,
        });
    }

    const badgeDominios = (
        <div className="flex items-center gap-2">
            {estadoDominios.esRiesgoPielAlto && (
                <span
                    id="badge-dominios-alto"
                    className="px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold transition-colors"
                >
                    Lesiones de piel: Riesgo alto
                </span>
            )}
            {estadoDominios.totalRiesgos > 0 && (
                <span
                    id="badge-dominios"
                    className="px-3 py-1 rounded-full text-blue-600 bg-blue-100 text-[11px] font-semibold"
                >
                    {estadoDominios.textoBadge}
                </span>
            )}
        </div>
    );

    const badgeDietas = (
        <span
            id="badge-dietas"
            className="text-[11px] font-medium text-slate-500 hidden sm:inline"
        >
            {partesBadgeDietas.length === 0 ? (
                <span className="text-slate-400" />
            ) : (
                partesBadgeDietas.map((parte, idx) => (
                    <Fragment key={parte}>
                        {idx > 0 && <span className="text-slate-300 mx-1">|</span>}
                        {parte}
                    </Fragment>
                ))
            )}
        </span>
    );

    const acordeones = [
        {
            key: 'dominios',
            titulo: 'Dominios NANDA, riesgos y comentarios.',
            badge: badgeDominios,
            contenido: (
                <ModuloDominios
                    clavePacienteFecha={clavePacienteFecha}
                    datosIniciales={planAcumulado}
                    onCambioEstado={setEstadoDominios}
                    onCambioDatos={fusionarDatosModulo}
                    onChange={fusionarDatosModulo}
                    onGuardar={handleGuardarModulo}
                />
            ),
            paddingContenido: 'p-1',
        },
        {
            key: 'dietas',
            titulo: 'Plan operativo · Dietas, frecuencia, terapia y vigilancia.',
            badge: badgeDietas,
            contenido: (
                <ModuloDietas
                    clavePacienteFecha={clavePacienteFecha}
                    planInicial={planAcumulado}
                    onCambioBadge={setPartesBadgeDietas}
                    onCambioDatos={fusionarDatosModulo}
                    onChange={fusionarDatosModulo}
                    onGuardar={handleGuardarModulo}
                />
            ),
            paddingContenido: 'p-1',
        },
        {
            key: 'seguridad',
            titulo: 'Plan operativo · Seguridad, movilización y aislamiento.',
            badge: (
                <div className="flex items-center gap-2">
                    {estadoSeguridad.textoAislamiento && (
                        <span
                            id="badge-seguridad-aislamiento"
                            className="px-3 py-1 rounded-full bg-amber-100/80 text-amber-800 text-[11px] font-semibold transition-colors"
                        >
                            {estadoSeguridad.textoAislamiento}
                        </span>
                    )}
                    {estadoSeguridad.tienePotasio && (
                        <span
                            id="badge-seguridad-potasio"
                            className="px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold transition-colors"
                        >
                            Reponer: Potasio
                        </span>
                    )}
                    {estadoSeguridad.resumen ? (
                        <span
                            id="badge-seguridad"
                            className="text-[11px] font-medium text-slate-500 hidden sm:inline"
                        >
                            {estadoSeguridad.resumen}
                        </span>
                    ) : (
                        <span id="badge-seguridad" className="hidden" />
                    )}
                </div>
            ),
            contenido: (
                <ModuloSeguridad
                    clavePacienteFecha={clavePacienteFecha}
                    planInicial={planAcumulado}
                    onCambioEstado={setEstadoSeguridad}
                    onChange={fusionarDatosModulo}
                    onGuardar={handleGuardarModulo}
                />
            ),
            paddingContenido: 'p-1',
        },
        {
            key: 'cuidados',
            titulo: 'Plan operativo · Cuidados, sondas y curaciones.',
            badge: estadoCuidados.textoBadge ? (
                <span
                    id="badge-cuidados"
                    className="text-[11px] font-medium text-slate-500 hidden sm:inline"
                >
                    {estadoCuidados.textoBadge}
                </span>
            ) : (
                <span id="badge-cuidados" className="hidden" />
            ),
            contenido: (
                <ModuloCuidados
                    clavePacienteFecha={clavePacienteFecha}
                    planInicial={planAcumulado}
                    onCambioEstado={setEstadoCuidados}
                    onChange={fusionarDatosModulo}
                    onGuardar={handleGuardarModulo}
                />
            ),
            paddingContenido: 'p-2',
        },
    ];

    return (
        <form
            ref={formRef}
            id="form-plan-cuidados"
            onSubmit={handleSubmit}
            className="space-y-2.5"
        >
            {hcActual && <input type="hidden" name="hc" value={hcActual} />}

            {acordeones.map((item) => {
                const estaAbierto = acordeonAbierto === item.key;
                return (
                    <div key={item.key} className="acordeon-item">
                        <button
                            type="button"
                            aria-expanded={estaAbierto}
                            onClick={() => toggleAcordeon(item.key)}
                            className="w-full bg-white hover:bg-blue-100/80 border border-slate-200/90 rounded-2xl px-7 py-5 shadow-2xs flex items-center justify-between gap-4 text-left transition cursor-pointer"
                        >
                            <span className="text-xl font-bold text-blue-900/90">
                                {item.titulo}
                            </span>
                            <div className="flex items-center gap-3 shrink-0">
                                {item.badge}
                                <svg
                                    className={`acordeon-flecha w-4 h-4 text-slate-700 transition-transform duration-200 ${
                                        estaAbierto ? 'rotate-180' : ''
                                    }`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </div>
                        </button>

                        {/* Siempre montado: se oculta con CSS/hidden para no destruir estado ni DOM */}
                        <div
                            hidden={!estaAbierto}
                            aria-hidden={!estaAbierto}
                            className={`acordeon-contenido mt-2.5 rounded-2xl ${item.paddingContenido}  ${
                                estaAbierto ? 'block' : 'hidden'
                            }`}
                        >
                            {item.contenido}
                        </div>
                    </div>
                );
            })}

            {/* Botón Inferior Centrado */}
            <div className="no-print flex justify-center gap-3 mt-4 mb-2">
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