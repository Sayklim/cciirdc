import { api } from '../lib/apiConfig';

export type MessageKind = 'contact' | 'service_request';
export type MessageStatus = 'new' | 'read' | 'answered';

export interface NewMessage {
    kind: MessageKind;
    name: string;
    email: string;
    subject?: string;
    message: string;
    organization?: string;
    jobTitle?: string;
    /** Honeypot: must stay empty; bots tend to fill it. */
    website?: string;
}

export interface StoredMessage extends Omit<NewMessage, 'website'> {
    id: string;
    status: MessageStatus;
    createdAt: string;
}

export const messageService = {
    send: async (message: NewMessage): Promise<void> => {
        await api.post('/contact', message);
    },
    list: async (): Promise<StoredMessage[]> => (await api.get<StoredMessage[]>('/contact')).data,
    setStatus: async (id: string, status: MessageStatus): Promise<void> => {
        await api.put(`/contact/${encodeURIComponent(id)}/status`, { status });
    },
    remove: async (id: string): Promise<void> => {
        await api.delete(`/contact/${encodeURIComponent(id)}`);
    },
};
