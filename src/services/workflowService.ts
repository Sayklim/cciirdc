import { api } from '../lib/apiConfig';
import type { ContentStatus } from './types';

export type ContentEntity = 'news' | 'services' | 'gallery' | 'resources';
export const ENTITIES: { id: ContentEntity; label: string }[] = [
    { id: 'news', label: 'News' }, { id: 'services', label: 'Service' },
    { id: 'gallery', label: 'Gallery' }, { id: 'resources', label: 'Resource' },
];
export const STATUS_LABEL: Record<ContentStatus, string> = { draft: 'Draft', in_review: 'In review', published: 'Published' };

export interface QueueItem { entity: ContentEntity; id: string; title: string; status: ContentStatus; updatedBy?: string; updatedAt?: string; deletedAt?: string }
export interface Revision { id: number; action: string; status: ContentStatus | null; username: string | null; createdAt: string }

interface Row { id: string; title: string; status: ContentStatus; updated_by?: string; updated_at?: string; deleted_at?: string }
const toItem = (entity: ContentEntity) => (r: Row): QueueItem => ({
    entity, id: r.id, title: r.title, status: r.status, updatedBy: r.updated_by, updatedAt: r.updated_at, deletedAt: r.deleted_at,
});

export const workflowService = {
    /** Items waiting for an administrator's decision, across all content types. */
    async listInReview(): Promise<QueueItem[]> {
        const lists = await Promise.all(ENTITIES.map(async (e) =>
            (await api.get<Row[]>(`/${e.id}?scope=admin&summary=1`)).data.filter((r) => r.status === 'in_review').map(toItem(e.id))));
        return lists.flat();
    },
    async listTrash(): Promise<QueueItem[]> {
        const lists = await Promise.all(ENTITIES.map(async (e) => (await api.get<Row[]>(`/${e.id}?scope=trash&summary=1`)).data.map(toItem(e.id))));
        return lists.flat();
    },
    setStatus: async (entity: ContentEntity, id: string, status: ContentStatus) => { await api.put(`/${entity}/${encodeURIComponent(id)}/status`, { status }); },
    restore: async (entity: ContentEntity, id: string) => { await api.post(`/${entity}/${encodeURIComponent(id)}/restore`, {}); },
    purge: async (entity: ContentEntity, id: string) => { await api.delete(`/${entity}/${encodeURIComponent(id)}/purge`); },
    revisions: async (entity: ContentEntity, id: string) => (await api.get<Revision[]>(`/${entity}/${encodeURIComponent(id)}/revisions`)).data,
    revision: async (entity: ContentEntity, id: string, revId: number) =>
        (await api.get<Revision & { snapshot: Record<string, unknown> }>(`/${entity}/${encodeURIComponent(id)}/revisions/${revId}`)).data,
    restoreRevision: async (entity: ContentEntity, id: string, revId: number) => { await api.post(`/${entity}/${encodeURIComponent(id)}/revisions/${revId}/restore`, {}); },
};
