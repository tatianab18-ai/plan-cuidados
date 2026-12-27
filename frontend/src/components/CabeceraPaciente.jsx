import { useEffect, useState } from 'react';

export default function CabeceraPaciente({
                                             paciente,
                                             cargando,
                                             onBuscarHc,
                                             onCargarDemo,
                                             onActualizarCampos,
                                         }) {
    const [hcInput, setHcInput] = useState('');
    const [boletaEntregadaA, setBoletaEntregadaA] = useState('');
    const [peso, setPeso] = useState('');
    const [diagnostico, setDiagnostico] = useState('');

    useEffect(() => {
        if (paciente) {
            setHcInput(paciente.historiaClinica ?? '');
            setBoletaEntregadaA(paciente.boletaEntregadaA ?? '');
            setPeso(paciente.peso ?? '');
            setDiagnostico(paciente.diagnostico ?? '');
        }
    }, [paciente]);

    function handleBuscarSubmit(e) {
        e.preventDefault();
        onBuscarHc(hcInput);
    }

    function handleCampoChange(campo, valor) {
        if (campo === 'boletaEntregadaA') setBoletaEntregadaA(valor);
        if (campo === 'peso') setPeso(valor);
        if (campo === 'diagnostico') setDiagnostico(valor);

        onActualizarCampos?.({
            boletaEntregadaA: campo === 'boletaEntregadaA' ? valor : boletaEntregadaA,
            peso: campo === 'peso' ? valor : peso,
            diagnostico: campo === 'diagnostico' ? valor : diagnostico,
        });
    }

    return (
        <div className="w-full bg-white border-b border-slate-200/80 shadow-xs px-6 pb-3 pt-3">
            <div className="max-w-10xl mx-auto">
                {/* Búsqueda por Historia Clínica */}
                <form
                    onSubmit={handleBuscarSubmit}
                    className={`flex flex-wrap items-center gap-3 ${paciente ? 'mb-4' : ''}`}
                >
                    <label htmlFor="historiaClinica" className="text-sm font-bold text-slate-800">
                        Historia clínica
                    </label>
                    <input
                        type="text"
                        id="historiaClinica"
                        name="hc"
                        required
                        value={hcInput}
                        onChange={(e) => setHcInput(e.target.value)}
                        placeholder="Digite número de cédula..."
                        className="w-52 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition"
                    />
                    <button
                        type="submit"
                        disabled={cargando}
                        className="no-print px-4 py-1.5 bg-blue-900/90 hover:bg-blue-900/80 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer disabled:opacity-50"
                    >
                        {cargando ? 'Buscando...' : 'Aceptar'}
                    </button>

                    {!paciente && onCargarDemo && (
                        <button
                            type="button"
                            onClick={onCargarDemo}
                            className="no-print px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium rounded-lg transition cursor-pointer"
                        >
                            Cargar paciente demo
                        </button>
                    )}
                </form>

                {/* Grilla de Datos Demográficos y Clínicos (SOLO aparece cuando existe un paciente) */}
                {paciente && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-y-2 gap-x-2 text-xs">
                        {/* Fila 1 */}
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Paciente</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.nombreCompleto || 'Camilo Sanchez Cruz'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Ingreso</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.numeroIngreso || '3'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Cama</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.cama || '20'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Procedencia</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.procedencia || 'Popayán'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Edad</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.edad ?? '25'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Fecha de Ingreso</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.fechaIngreso || '02/10/2026'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Especialidad</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.especialidad || 'Urgencias'}
                            </p>
                        </div>

                        {/* Fila 2 */}
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Entidad</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.entidad || 'Nueva EPS'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <p className="text-[11px] text-slate-400 font-medium">Teléfono</p>
                            <p className="font-bold text-slate-800 mt-0.5">
                                {paciente.telefono || '3156167813'}
                            </p>
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <label htmlFor="boletaEntregadaA" className="text-[11px] text-slate-400 font-medium block">
                                Boleta Entregada A
                            </label>
                            <input
                                type="text"
                                id="boletaEntregadaA"
                                name="boletaEntregadaA"
                                value={boletaEntregadaA}
                                onChange={(e) => handleCampoChange('boletaEntregadaA', e.target.value)}
                                placeholder="Escribir nombre"
                                className="flex-1 w-full font-bold text-slate-800 mt-0.5 rounded-lg focus:outline-none placeholder:font-light focus:border-blue-500 bg-[#F4F7FA] transition pl-1"
                            />
                        </div>
                        <div className="bg-blue-800/5 rounded-md p-1">
                            <label htmlFor="peso" className="text-[11px] text-slate-400 font-medium block">
                                Peso
                            </label>
                            <input
                                type="text"
                                id="peso"
                                name="peso"
                                value={peso}
                                onChange={(e) => handleCampoChange('peso', e.target.value)}
                                placeholder="Ej: 41kg"
                                className="flex-1 w-full font-bold text-slate-800 mt-0.5 rounded-lg focus:outline-none placeholder:font-light focus:border-blue-500 bg-[#F4F7FA] transition pl-1"
                            />
                        </div>
                        <div className="col-span-3 lg:col-span-3 bg-blue-800/5 rounded-md p-1 w-full">
                            <label htmlFor="diagnostico" className="text-[11px] text-slate-400 font-medium block">
                                Diagnósticos
                            </label>
                            <input
                                type="text"
                                id="diagnostico"
                                name="diagnostico"
                                value={diagnostico}
                                onChange={(e) => handleCampoChange('diagnostico', e.target.value)}
                                placeholder="Escribir diagnóstico"
                                className="flex-1 w-full font-bold text-slate-800 mt-0.5 rounded-lg focus:outline-none placeholder:font-light focus:border-blue-500 bg-[#F4F7FA] transition pl-1"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}