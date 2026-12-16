import { type ServiceItem } from '../data/serviceData';
import { API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

export type { ServiceItem };

export interface ServiceItemWithMedia extends ServiceItem {
    imageUrl?: string;
}

export interface ServiceContent {
    header: {
        title: string;
        titleAm: string;
        subtitle: string;
        subtitleAm: string;
    };
    items: ServiceItemWithMedia[];
}

const mapBackendToServiceItem = (item: any): ServiceItemWithMedia => {
    const mapped: ServiceItemWithMedia = {
        id: item.id,
        title: item.title,
        titleAm: item.title_am || item.titleAm,
        description: item.description,
        descriptionAm: item.description_am || item.descriptionAm,
        category: item.category,
        tag: item.tag,
        imageUrl: item.image_url || item.imageUrl,
        details: item.details,
        detailsAm: item.details_am || item.detailsAm
    };

    // Enhanced fallback for images if not provided by backend
    if (!mapped.imageUrl) {
        const fallbackImages: Record<string, string> = {
            'R&D': 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop',
            'Technical': 'https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?q=80&w=800&auto=format&fit=crop',
            'Capacity': 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop',
            'Support': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop'
        };
        mapped.imageUrl = fallbackImages[mapped.tag] || 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=800&auto=format&fit=crop';
    }

    return mapped;
};

/**
 * Service to handle institutional services data with MySQL backend.
 */
export const serviceService = {
    getServiceContent: async (): Promise<ServiceContent> => {
        try {
            const headerRes = await fetch(`${API_BASE_URL}/content/services_header`, { cache: 'no-store' });
            const itemsRes = await fetch(`${API_BASE_URL}/services`, { cache: 'no-store' });

            let header = {
                title: "Industrial Service Matrix",
                titleAm: "የኢንዱስትሪ አገልግሎት ማውጫ",
                subtitle: "Comprehensive institutional solutions driving national chemical synthesis and construction material excellence.",
                subtitleAm: "ብሔራዊ የኬሚካል ውህደት እና የኮንስትራክሽን ማቴሪያል የላቀ ደረጃን የሚያንቀሳቅሱ አጠቃላይ ተቋማዊ መፍትሄዎች።",
            };

            if (headerRes.ok) {
                header = await headerRes.json();
            }

            const rawItems = itemsRes.ok ? await itemsRes.json() : [];
            const items = rawItems.map(mapBackendToServiceItem);

            return { header, items };
        } catch (error) {
            console.error("Failed to fetch service content", error);
            return {
                header: {
                    title: "Service Matrix",
                    titleAm: "የአገልግሎት ማውጫ",
                    subtitle: "Comprehensive institutional solutions driving national digital transformation and infrastructure excellence.",
                    subtitleAm: "ብሔራዊ የዲጂታል ትራንስፎርሜሽን እና የመሰረተ ልማት የላቀ ደረጃን የሚያንቀሳቅሱ አጠቃላይ ተቋማዊ መፍትሄዎች።",
                },
                items: []
            };
        }
    },

    updateServiceHeader: async (header: ServiceContent['header']): Promise<void> => {
        await fetch(`${API_BASE_URL}/content/services_header`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(header)
        });
    },

    getServiceById: async (id: string): Promise<ServiceItemWithMedia | undefined> => {
        const response = await fetch(`${API_BASE_URL}/services/${id}`);
        if (!response.ok) return undefined;
        const raw = await response.json();
        return mapBackendToServiceItem(raw);
    },

    addService: async (service: Omit<ServiceItemWithMedia, 'id'>): Promise<ServiceItemWithMedia> => {
        const id = `SRV-${Date.now()}`;
        const payload = {
            ...service,
            id,
            title_am: service.titleAm,
            description_am: service.descriptionAm,
            image_url: service.imageUrl,
            details_am: service.detailsAm
        };
        const response = await fetch(`${API_BASE_URL}/services`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("Failed to add service");
        return { ...service, id };
    },

    updateService: async (id: string, updates: Partial<ServiceItemWithMedia>): Promise<void> => {
        const payload = {
            ...updates,
            title_am: updates.titleAm,
            description_am: updates.descriptionAm,
            image_url: updates.imageUrl,
            details_am: updates.detailsAm
        };
        await fetch(`${API_BASE_URL}/services/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(payload)
        });
    },

    deleteService: async (id: string): Promise<void> => {
        await fetch(`${API_BASE_URL}/services/${id}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });
    }
};

