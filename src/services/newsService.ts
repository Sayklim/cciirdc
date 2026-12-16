import { type NewsItem } from '../data/newsData';
import { api, getOrNull } from '../lib/apiConfig';
import { listUrl, type BackendRow, type ContentStatus, type ListOptions } from './types';

export interface NewsContent {
    header: {
        title: string;
        titleAm: string;
        subtitle: string;
        subtitleAm: string;
    };
    items: NewsItem[];
}

const mapBackendToNewsItem = (item: BackendRow): NewsItem => ({
    id: item.id,
    title: item.title,
    titleAm: item.title_am || item.titleAm,
    date: item.date,
    category: item.category,
    excerpt: item.description || item.excerpt,
    excerptAm: item.description_am || item.excerptAm,
    content: item.content,
    contentAm: item.content_am || item.contentAm,
    image: item.image_url || item.image || item.imageUrl,
    status: item.status as ContentStatus | undefined
});

/**
 * Service to handle news-related data fetching and manipulation with MySQL backend.
 */
export const newsService = {
    /**
     * Retrieves the entire news content (header + items).
     */
    getNewsContent: async (options: ListOptions = {}): Promise<NewsContent> => {
        const list = listUrl('/news', options);
        try {
            const [headerData, rawItemsData] = await Promise.all([
                getOrNull<NewsContent['header']>('/content/news_header'),
                getOrNull<BackendRow[]>(list),
            ]);

            let header = {
                title: "News & Intelligence",
                titleAm: "ዜና እና መረጃዎች",
                subtitle: "The latest institutional developments, R&D breakthroughs, and strategic updates from CCIIRDC.",
                subtitleAm: "የቅርብ ጊዜ የተቋማዊ ለውጦች፣ የጥናትና ምርምር ውጤቶች እና ስልታዊ የሆኑ የጨርቃጨርቅ መረጃዎችን ከማዕከሉ ያግኙ።",
            };

            if (headerData) header = headerData;

            const rawItems = rawItemsData ?? [];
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
        await api.post('/content/news_header', header);
    },

    /**
     * Retrieves all news items from storage.
     */
    getAllNews: async (options: ListOptions = {}): Promise<NewsItem[]> => {
        try {
            const raw = (await api.get<BackendRow[]>(listUrl('/news', options))).data;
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
        const raw = await getOrNull<BackendRow>(`/news/${encodeURIComponent(id)}`);
        return raw ? mapBackendToNewsItem(raw) : undefined;
    },

    /**
     * Retrieves a subset of news items for previews.
     */
    getRecentNews: async (limit: number = 3): Promise<NewsItem[]> => {
        const allNews = await newsService.getAllNews({ summary: true });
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
            author: item.author || '',
            authorAm: item.authorAm || '',
            imageUrl: item.image || '',
            tag: item.category || ''
        };
        await api.post('/news', payload);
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
            author: updatedItem.author || '',
            authorAm: updatedItem.authorAm || '',
            imageUrl: updatedItem.image || '',
            tag: updatedItem.category || ''
        };
        await api.put(`/news/${updatedItem.id}`, payload);
    },

    /**
     * Deletes a news item by ID.
     */
    deleteNews: async (id: string): Promise<void> => {
        await api.delete(`/news/${id}`);
    }
};

