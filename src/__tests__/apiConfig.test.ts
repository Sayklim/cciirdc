import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api, ApiError, getOrNull } from '../lib/apiConfig';

const fetchMock = vi.fn();
const json = (body: unknown, status = 200) =>
    Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    localStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe('api client', () => {
    it('returns parsed data on success', async () => {
        fetchMock.mockReturnValueOnce(json({ ok: 1 }));
        expect((await api.get<{ ok: number }>('/x')).data).toEqual({ ok: 1 });
    });

    it('sends the bearer token from the stored session', async () => {
        localStorage.setItem('cciirdc_session', JSON.stringify({ token: 'abc', expiresAt: Date.now() + 1e6, user: {} }));
        fetchMock.mockReturnValueOnce(json({}));
        await api.post('/x', { a: 1 });
        const init = fetchMock.mock.calls[0][1] as RequestInit;
        expect((init.headers as Record<string, string>).Authorization).toBe('Bearer abc');
        expect(init.method).toBe('POST');
        expect(init.body).toBe('{"a":1}');
    });

    it('throws ApiError carrying the server message and status', async () => {
        fetchMock.mockReturnValueOnce(json({ message: 'Permission denied' }, 403));
        await expect(api.delete('/x')).rejects.toMatchObject({ name: 'ApiError', message: 'Permission denied', status: 403 });
    });

    it('wraps network failures as ApiError with status 0', async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
        const err = await api.get('/x').catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err.status).toBe(0);
    });

    it('aborts slow requests after the timeout', async () => {
        fetchMock.mockImplementationOnce((_url: string, init: RequestInit) => new Promise((_res, rej) => {
            init.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')));
        }));
        const err = await api.get('/slow', { timeoutMs: 20 }).catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err.message).toMatch(/timed out/);
    });

    it('getOrNull resolves to null instead of throwing', async () => {
        fetchMock.mockReturnValueOnce(json({ message: 'nope' }, 404));
        expect(await getOrNull('/missing')).toBeNull();
    });
});
