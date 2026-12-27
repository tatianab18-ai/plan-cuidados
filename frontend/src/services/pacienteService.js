import api from './api';

export async function buscarPacientePorHc(hc) {
    const historiaClinica = String(hc ?? '').trim();
    if (!historiaClinica) {
        throw new Error('Ingresa un número de historia clínica.');
    }

    const { data } = await api.get('/plan-cuidados/paciente', {
        params: { hc: historiaClinica },
    });
    return data;
}