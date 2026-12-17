import { api } from '../lib/apiConfig';

export type SearchType = 'news' | 'service' | 'gallery' | 'resource';

export interface SearchResult {
    type: SearchType;
    id: string;
    title: string;
    titleEn: string | null;
    titleAm: string | null;
    /** Excerpt with the [start, end) ranges of the matching words. */
    snippet: { text: string; matches: [number, number][] } | null;
    image: string | null;
    category: string | null;
    date: string | null;
    /** Site path in the default (Amharic) URL scheme; use the localized Link. */
    path: string;
    fileUrl?: string;
}

export interface SearchResponse {
    query: string;
    total: number;
    /** True when no item had all the words and items with some of them are shown. */
    partial: boolean;
    results: SearchResult[];
}

export const PAGE_SIZE = 10;

export const searchService = {
    search: async (params: { q: string; lang: 'am' | 'en'; type?: SearchType; offset?: number; limit?: number }): Promise<SearchResponse> => {
        const q = new URLSearchParams({ q: params.q, lang: params.lang, limit: String(params.limit ?? PAGE_SIZE), offset: String(params.offset ?? 0) });
        if (params.type) q.set('type', params.type);
        return (await api.get<SearchResponse>(`/search?${q}`)).data;
    },
};
