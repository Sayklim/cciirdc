import { type ResourceItem } from '../data/resourceData';
import { api, getOrNull } from '../lib/apiConfig';
import { listUrl, type BackendRow, type ContentStatus, type ListOptions } from './types';

export type { ResourceItem };

export interface ResourceContent {
    header: {
        title: string;
        titleAm: string;
        subtitle: string;
        subtitleAm: string;
    };
    items: ResourceItem[];
}

const mapBackendToResource = (item: BackendRow): ResourceItem => ({
    id: item.id,
    title: item.title,
    titleAm: item.title_am || item.titleAm,
    type: item.type,
    size: item.size,
    date: item.date,
    url: item.url,
    status: item.status as ContentStatus | undefined
});

/**
 * Service to handle institutional document and software resource data with MySQL backend.
 */
export const resourceService = {
    getResourceContent: async (options: ListOptions = {}): Promise<ResourceContent> => {
        try {
            const [headerData, rawItemsData] = await Promise.all([
                getOrNull<ResourceContent['header']>('/content/resources_header'),
                getOrNull<BackendRow[]>(listUrl('/resources', options)),
            ]);

            let header = {
                title: "Industrial Knowledge Archive",
                titleAm: "የኢንዱስትሪ ዕውቀት ማህደር",
                subtitle: "Access the central repository for chemical safety standards, construction material metrics, and sectoral policy documentation.",
                subtitleAm: "የኬሚካል ደህንነት ደረጃዎችን፣ የኮንስትራክሽን ማቴሪያል መለኪያዎችን እና የዘርፉን የፖሊሲ ሰነዶች ከማዕከላዊ ማከማቻው ያግኙ።",
            };

            if (headerData) header = headerData;

            const rawItems = rawItemsData ?? [];
            const items = rawItems.map(mapBackendToResource);

            return { header, items };
        } catch (error) {
            console.error("Failed to fetch resource content", error);
            return {
                header: {
                    title: "Knowledge Archive",
                    titleAm: "የዕውቀት ማህደር",
                    subtitle: "Access the central repository for technical standards, annual performance metrics, and strategic policy documentation.",
                    subtitleAm: "ቴክኒካዊ ደረጃዎችን፣ ዓመታዊ የአፈጻጸም መለኪያዎችን እና ስልታዊ የፖሊሲ ሰነዶችን ከማዕከላዊ ማከማቻው ያግኙ።",
                },
                items: []
            };
        }
    },

    updateResourceHeader: async (header: ResourceContent['header']): Promise<void> => {
        await api.post('/content/resources_header', header);
    },

    addResource: async (resource: Omit<ResourceItem, 'id'>): Promise<ResourceItem> => {
        const id = `RES-${Date.now()}`;
        const payload = {
            ...resource,
            id,
            title_am: resource.titleAm
        };
        await api.post('/resources', payload);
        return { ...resource, id };
    },

    updateResource: async (id: string, updates: Partial<ResourceItem>): Promise<void> => {
        const payload = {
            ...updates,
            title_am: updates.titleAm
        };
        await api.put(`/resources/${id}`, payload);
    },

    deleteResource: async (id: string): Promise<void> => {
        await api.delete(`/resources/${id}`);
    }
};

