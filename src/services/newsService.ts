import { type NewsItem } from '../data/newsData';
import { API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

export interface NewsContent {
    header: {
        title: string;
        titleAm: string;
        subtitle: string;
        subtitleAm: string;
    };
    items: NewsItem[];
}

const mapBackendToNewsItem = (item: any): NewsItem => ({
    id: item.id,
    title: item.title,
    titleAm: item.title_am || item.titleAm,
    date: item.date,
    category: item.category,
    excerpt: item.description || item.excerpt,
    excerptAm: item.description_am || item.excerptAm,
    content: item.content,
    contentAm: item.content_am || item.contentAm,
    image: item.image_url || item.image || item.imageUrl
});

/**
 * Service to handle news-related data fetching and manipulation with MySQL backend.
 */
export const newsService = {
    /**
     * Retrieves the entire news content (header + items).
     */
    getNewsContent: async (): Promise<NewsContent> => {
        try {
            const headerResponse = await fetch(`${API_BASE_URL}/content/news_header`, { cache: 'no-store' });
            const itemsResponse = await fetch(`${API_BASE_URL}/news`, { cache: 'no-store' });

            let header = {
                title: "News & Intelligence",
                titleAm: "ዜና እና መረጃዎች",
                subtitle: "The latest institutional developments, R&D breakthroughs, and strategic updates from CCIIRDC.",
                subtitleAm: "የቅርብ ጊዜ የተቋማዊ ለውጦች፣ የጥናትና ምርምር ውጤቶች እና ስልታዊ የሆኑ የጨርቃጨርቅ መረጃዎችን ከማዕከሉ ያግኙ።",
            };

            if (headerResponse.ok) {
                header = await headerResponse.json();
            }

            const rawItems = itemsResponse.ok ? await itemsResponse.json() : [];
            const items = rawItems.map(mapBackendToNewsItem);

            return { header, items };
        } catch (error) {
            console.error("Failed to fetch news content", error);
            return {
                header: {
                    title: "News & Intelligence",
                    titleAm: "ዜና እና መረጃዎች",
                    subtitle: "The latest institutional developments, R&D breakthroughs, and strategic updates from CCIIRDC.",
                    subtitleAm: "የቅርብ ጊዜ የተቋማዊ ለውጦች፣ የጥናትና ምርምር ውጤቶች እና ስልታዊ የሆኑ የጨርቃጨርቅ መረጃዎችን ከማዕከሉ ያግኙ።",
                },
                items: []
            };
        }
    },

    /**
     * Updates the news header content.
     */
    updateNewsHeader: async (header: NewsContent['header']): Promise<void> => {
        await fetch(`${API_BASE_URL}/content/news_header`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(header)
        });
    },

    /**
     * Retrieves all news items from storage.
     */
    getAllNews: async (): Promise<NewsItem[]> => {
        try {
            const response = await fetch(`${API_BASE_URL}/news`, { cache: 'no-store' });
            const raw = response.ok ? await response.json() : [];
            return raw.map(mapBackendToNewsItem);
        } catch (error) {
            console.error("Failed to fetch news", error);
            return [];
        }
    },

    /**
     * Retrieves a single news item by ID.
     */
    getNewsById: async (id: string): Promise<NewsItem | undefined> => {
        const response = await fetch(`${API_BASE_URL}/news/${id}`);
        if (!response.ok) return undefined;
        const raw = await response.json();
        return mapBackendToNewsItem(raw);
    },

    /**
     * Retrieves a subset of news items for previews.
     */
    getRecentNews: async (limit: number = 3): Promise<NewsItem[]> => {
        const allNews = await newsService.getAllNews();
        return allNews
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, limit);
    },

    /**
     * Adds a new news item.
     */
    addNews: async (item: NewsItem): Promise<void> => {
        const payload = {
            ...item,
            title: item.title || '',
            titleAm: item.titleAm || '',
            description: item.excerpt || '',
            descriptionAm: item.excerptAm || '',
            content: item.content || '',
            contentAm: item.contentAm || '',
            author: (item as any).author || '',
            authorAm: (item as any).authorAm || '',
            imageUrl: item.image || '',
            tag: item.category || ''
        };
        await fetch(`${API_BASE_URL}/news`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(payload)
        });
    },

    /**
     * Updates an existing news item.
     */
    updateNews: async (updatedItem: NewsItem): Promise<void> => {
        const payload = {
            ...updatedItem,
            title: updatedItem.title || '',
            titleAm: updatedItem.titleAm || '',
            description: updatedItem.excerpt || '',
            descriptionAm: updatedItem.excerptAm || '',
            content: updatedItem.content || '',
            contentAm: updatedItem.contentAm || '',
            author: (updatedItem as any).author || '',
            authorAm: (updatedItem as any).authorAm || '',
            imageUrl: updatedItem.image || '',
            tag: updatedItem.category || ''
        };
        await fetch(`${API_BASE_URL}/news/${updatedItem.id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(payload)
        });
    },

    /**
     * Deletes a news item by ID.
     */
    deleteNews: async (id: string): Promise<void> => {
        await fetch(`${API_BASE_URL}/news/${id}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });
    }
};

