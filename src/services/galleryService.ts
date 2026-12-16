import { api, getOrNull } from '../lib/apiConfig';
import { listUrl, type BackendRow, type ContentStatus, type ListOptions } from './types';

export interface GalleryItem {
    id: string;
    title: string;
    titleAm: string;
    description: string;
    descriptionAm: string;
    date: string;
    category: 'EVENT' | 'SEMINAR' | 'EXHIBITION' | 'PROJECT' | 'WORKSHOP';
    location?: string;
    locationAm?: string;
    imageUrl: string;
    status?: ContentStatus;
}

export interface GalleryContent {
    header: {
        title: string;
        titleAm: string;
        subtitle: string;
        subtitleAm: string;
        categories: { id: string; label: string; labelAm: string; }[];
    };
    items: GalleryItem[];
}

const mapBackendToGalleryItem = (item: BackendRow): GalleryItem => ({
    id: item.id,
    title: item.title,
    titleAm: item.title_am || item.titleAm,
    description: item.description,
    descriptionAm: item.description_am || item.descriptionAm,
    date: item.date,
    category: item.category as GalleryItem['category'],
    location: item.location,
    locationAm: item.location_am || item.locationAm,
    imageUrl: item.image_url || item.imageUrl,
    status: item.status as ContentStatus | undefined
});

/**
 * Service to handle institutional gallery data with MySQL backend.
 */
export const galleryService = {
    getGalleryContent: async (options: ListOptions = {}): Promise<GalleryContent> => {
        try {
            const [headerData, rawItemsData] = await Promise.all([
                getOrNull<GalleryContent['header']>('/content/gallery_header'),
                getOrNull<BackendRow[]>(listUrl('/gallery', options)),
            ]);

            let header = {
                title: "Industrial Visual Archive",
                titleAm: "የኢንዱስትሪ ምስል ማህደር",
                subtitle: "Visual records of our chemical R&D breakthroughs, construction material milestones, and collaborative industrial projects.",
                subtitleAm: "የኬሚካል ምርምር ስኬቶቻችን፣ የኮንስትራክሽን ማቴሪያል ክንውኖቻችን እና የጋራ የኢንዱስትሪ ፕሮጀክቶቻችን የእይታ መዝገቦች።",
                categories: [
                    { id: 'ALL', label: 'All', labelAm: 'ሁሉም' },
                    { id: 'EVENT', label: 'Events', labelAm: 'ኩነቶች' },
                    { id: 'SEMINAR', label: 'Seminars', labelAm: 'ሴሚናሮች' },
                    { id: 'EXHIBITION', label: 'Exhibitions', labelAm: 'ኤግዚቢሽኖች' },
                    { id: 'PROJECT', label: 'Projects', labelAm: 'ፕሮጀክቶች' },
                    { id: 'WORKSHOP', label: 'Workshops', labelAm: 'ወርክሾፖች' },
                ]
            };

            if (headerData) header = headerData;

            const rawItems = rawItemsData ?? [];
            const items = rawItems.map(mapBackendToGalleryItem);

            return { header, items };
        } catch (error) {
            console.error("Failed to fetch gallery content", error);
            return {
                header: {
                    title: "Institutional Gallery",
                    titleAm: "ተቋማዊ የፎቶ ማህደር",
                    subtitle: "Visual records of our technological advancements, research milestones, and collaborative projects.",
                    subtitleAm: "የቴክኖሎጂ ግስጋሴዎቻችን፣ የምርምር ክንውኖቻችን እና የጋራ ፕሮጀክቶቻችን የእይታ መዝገቦች።",
                    categories: []
                },
                items: []
            };
        }
    },

    updateGalleryHeader: async (header: GalleryContent['header']): Promise<void> => {
        await api.post('/content/gallery_header', header);
    },

    addGalleryItem: async (item: GalleryItem): Promise<void> => {
        const payload = {
            ...item,
            title_am: item.titleAm,
            description_am: item.descriptionAm,
            location_am: item.locationAm,
            image_url: item.imageUrl
        };
        await api.post('/gallery', payload);
    },

    deleteGalleryItem: async (id: string): Promise<void> => {
        await api.delete(`/gallery/${id}`);
    },

    updateGalleryItem: async (id: string, item: Partial<GalleryItem>): Promise<void> => {
        const payload = {
            ...item,
            title_am: item.titleAm,
            description_am: item.descriptionAm,
            location_am: item.locationAm,
            image_url: item.imageUrl
        };
        await api.put(`/gallery/${id}`, payload);
    }
};

