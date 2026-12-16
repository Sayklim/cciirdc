import { api, API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

export interface Me {
    user: { id: string; username: string; email: string; role: 'admin' | 'editor' | 'guest'; mfaEnabled: boolean };
    permissions: Record<string, boolean>;
    mfa: { available: boolean; required: boolean; enabled: boolean };
    editorsCanPublish: boolean;
}
export interface AuditEntry { id: number; createdAt: string; username: string | null; role: string | null; action: string; entity: string | null; entityId: string | null; summary: string | null; ip: string | null }
export interface MediaFile { id: string; url: string; name: string; mime: string; kind: 'image' | 'document'; size: number; altEn: string | null; altAm: string | null; uploadedBy: string | null; createdAt: string }
export interface UsageItem { type: string; id: string; title: string }

export const securityService = {
    me: async () => (await api.get<Me>('/auth/me')).data,
    mfaSetup: async () => (await api.post<{ secret: string; otpauthUri: string }>('/auth/mfa/setup', {})).data,
    mfaEnable: async (code: string) => (await api.post<{ recoveryCodes: string[] }>('/auth/mfa/enable', { code })).data,
    mfaDisable: async (password: string, code: string) => { await api.post('/auth/mfa/disable', { password, code }); },
    logoutAll: async () => { await api.post('/auth/logout_all', {}); },
    resetUserMfa: async (userId: string) => { await api.post(`/users/${encodeURIComponent(userId)}/mfa/reset`, {}); },

    audit: async (params: { limit: number; offset: number; user?: string; action?: string }) => {
        const q = new URLSearchParams({ limit: String(params.limit), offset: String(params.offset) });
        if (params.user) q.set('user', params.user);
        if (params.action) q.set('action', params.action);
        const res = await fetchWithTotal<AuditEntry[]>(`/audit?${q}`);
        return res;
    },

    media: async (params: { limit: number; offset: number; kind?: 'image' | 'document' }) => {
        const q = new URLSearchParams({ limit: String(params.limit), offset: String(params.offset) });
        if (params.kind) q.set('kind', params.kind);
        return fetchWithTotal<MediaFile[]>(`/media?${q}`);
    },
    saveAlt: async (id: string, altEn: string, altAm: string) => { await api.put(`/media/${encodeURIComponent(id)}`, { altEn, altAm }); },
    mediaUsage: async (id: string) => (await api.get<UsageItem[]>(`/media/${encodeURIComponent(id)}/usage`)).data,
    deleteMedia: async (id: string) => { await api.delete(`/media/${encodeURIComponent(id)}`); },
};

// The api client returns only the body; lists need the total from the X-Total-Count header.
async function fetchWithTotal<T>(url: string): Promise<{ items: T; total: number }> {
    const res = await fetch(`${API_BASE_URL}${url}`, { headers: getAuthHeader() });
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || `Request failed (${res.status})`);
    return { items: (await res.json()) as T, total: Number(res.headers.get('X-Total-Count') || 0) };
}
