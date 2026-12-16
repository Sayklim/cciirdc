import { getAuthHeader } from '../services/userService';

export const API_BASE_URL = import.meta.env.MODE === 'production'
    ? '/api'
    : 'http://localhost:5000/api';

export const api = {
    get: async (url: string) => {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            headers: getAuthHeader()
        });
        if (!response.ok) throw new Error(`GET ${url} failed: ${response.statusText}`);
        return { data: await response.json() };
    },
    post: async (url: string, body: any) => {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(body)
        });
        if (!response.ok) throw new Error(`POST ${url} failed: ${response.statusText}`);
        return { data: await response.json() };
    },
    put: async (url: string, body: any) => {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(body)
        });
        if (!response.ok) throw new Error(`PUT ${url} failed: ${response.statusText}`);
        return { data: await response.json() };
    },
    delete: async (url: string) => {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });
        if (!response.ok) throw new Error(`DELETE ${url} failed: ${response.statusText}`);
        return { data: await response.json() };
    }
};
