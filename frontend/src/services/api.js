import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Interceptor opcional para manejar errores globales de red o servidor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.mensaje ||
            error.response?.data?.message ||
            error.message ||
            'Error al comunicarse con el servidor';
        return Promise.reject(new Error(message));
    }
);

export default api;