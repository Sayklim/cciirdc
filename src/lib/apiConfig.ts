import { getAuthHeader } from '../services/userService';

export const API_BASE_URL = import.meta.env.MODE === 'production'
    ? '/api'
    : 'http://localhost:5000/api';

/** Error thrown for any failed API call. `status` is 0 for network errors and timeouts. */
export class ApiError extends Error {
    readonly status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

export interface RequestOptions {
    /** Abort after this many milliseconds (default 15s) so slow connections fail visibly. */
    timeoutMs?: number;
    cache?: RequestCache;
}

const DEFAULT_TIMEOUT_MS = 15_000;

async function request<T>(method: string, url: string, body?: unknown, options: RequestOptions = {}): Promise<{ data: T; status: number }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    try {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            method,
            headers: {
                // For FormData the browser sets the multipart Content-Type (with boundary) itself
                ...(body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
                ...getAuthHeader(),
            },
            body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
            cache: options.cache,
            signal: controller.signal,
        });

        if (!response.ok) {
            let message = `${method} ${url} failed (${response.status})`;
            try {
                const payload = await response.json();
                if (payload && typeof payload.message === 'string') message = payload.message;
            } catch { /* non-JSON error body */ }
            throw new ApiError(message, response.status);
        }
        return { data: (await response.json()) as T, status: response.status };
    } catch (error) {
        if (error instanceof ApiError) throw error;
        if (error instanceof DOMException && error.name === 'AbortError') {
            throw new ApiError(`${method} ${url} timed out`, 0);
        }
        throw new ApiError(error instanceof Error ? error.message : 'Network error', 0);
    } finally {
        clearTimeout(timer);
    }
}

/** Single typed entry point to the backend API. Throws ApiError on any failure. */
export const api = {
    get: <T = unknown>(url: string, options?: RequestOptions) => request<T>('GET', url, undefined, options),
    post: <T = unknown>(url: string, body: unknown, options?: RequestOptions) => request<T>('POST', url, body, options),
    put: <T = unknown>(url: string, body: unknown, options?: RequestOptions) => request<T>('PUT', url, body, options),
    delete: <T = unknown>(url: string, options?: RequestOptions) => request<T>('DELETE', url, undefined, options),
    /** multipart/form-data POST (file uploads); longer timeout for slow connections. */
    upload: <T = unknown>(url: string, form: FormData, options?: RequestOptions) => request<T>('POST', url, form, { timeoutMs: 120_000, ...options }),
};

/** GET that resolves to null instead of throwing (for optional content with built-in defaults). */
export async function getOrNull<T>(url: string, options?: RequestOptions): Promise<T | null> {
    try {
        return (await api.get<T>(url, options)).data;
    } catch (error) {
        console.error(`Failed to load ${url}`, error);
        return null;
    }
}
