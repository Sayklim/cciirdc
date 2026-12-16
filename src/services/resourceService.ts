import { type ResourceItem } from '../data/resourceData';
import { API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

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

const mapBackendToResource = (item: any): ResourceItem => ({
    id: item.id,
    title: item.title,
    titleAm: item.title_am || item.titleAm,
    type: item.type,
    size: item.size,
    date: item.date,
    url: item.url
});

/**
 * Service to handle institutional document and software resource data with MySQL backend.
 */
export const resourceService = {
    getResourceContent: async (): Promise<ResourceContent> => {
        try {
            const headerRes = await fetch(`${API_BASE_URL}/content/resources_header`, { cache: 'no-store' });
            const itemsRes = await fetch(`${API_BASE_URL}/resources`, { cache: 'no-store' });

            let header = {
                title: "Industrial Knowledge Archive",
                titleAm: "የኢንዱስትሪ ዕውቀት ማህደር",
                subtitle: "Access the central repository for chemical safety standards, construction material metrics, and sectoral policy documentation.",
                subtitleAm: "የኬሚካል ደህንነት ደረጃዎችን፣ የኮንስትራክሽን ማቴሪያል መለኪያዎችን እና የዘርፉን የፖሊሲ ሰነዶች ከማዕከላዊ ማከማቻው ያግኙ።",
            };

            if (headerRes.ok) {
                header = await headerRes.json();
            }

            const rawItems = itemsRes.ok ? await itemsRes.json() : [];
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
        await fetch(`${API_BASE_URL}/content/resources_header`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(header)
        });
    },

    addResource: async (resource: Omit<ResourceItem, 'id'>): Promise<ResourceItem> => {
        const id = `RES-${Date.now()}`;
        const payload = {
            ...resource,
            id,
            title_am: resource.titleAm
        };
        const response = await fetch(`${API_BASE_URL}/resources`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("Failed to add resource");
        return { ...resource, id };
    },

    updateResource: async (id: string, updates: Partial<ResourceItem>): Promise<void> => {
        const payload = {
            ...updates,
            title_am: updates.titleAm
        };
        await fetch(`${API_BASE_URL}/resources/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(payload)
        });
    },

    deleteResource: async (id: string): Promise<void> => {
        await fetch(`${API_BASE_URL}/resources/${id}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });
    }
};

