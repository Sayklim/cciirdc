import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { newsService } from '../services/newsService';

// The service talks to the API with fetch; replace it so tests never need a backend.
const fetchMock = vi.fn();
const json = (body: unknown, status = 200) =>
    Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

const rows = [
    { id: 'a', title: 'Old', title_am: 'ድሮ', description: 'd', date: 'January 5, 2026', category: 'R&D', content: 'c', image_url: '/i.png' },
    { id: 'b', title: 'New', title_am: 'አዲስ', description: 'd', date: 'March 9, 2026', category: 'R&D', content: 'c', image_url: '/j.png' },
    { id: 'c', title: 'Mid', date: 'February 1, 2026', category: 'Industry', content: 'c' },
];

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('newsService', () => {
    it('maps backend rows (snake_case) to news items', async () => {
        fetchMock.mockReturnValueOnce(json(rows));
        const news = await newsService.getAllNews();
        expect(news).toHaveLength(3);
        expect(news[0]).toMatchObject({ id: 'a', titleAm: 'ድሮ', image: '/i.png', excerpt: 'd' });
    });

    it('returns an empty list when the API is unreachable', async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
        expect(await newsService.getAllNews()).toEqual([]);
    });

    it('returns an empty list on a server error', async () => {
        fetchMock.mockReturnValueOnce(json({ message: 'Internal server error' }, 500));
        expect(await newsService.getAllNews()).toEqual([]);
    });

    it('looks up one item by id and returns undefined for 404', async () => {
        fetchMock.mockReturnValueOnce(json(rows[0]));
        expect((await newsService.getNewsById('a'))?.id).toBe('a');
        fetchMock.mockReturnValueOnce(json({ message: 'News not found' }, 404));
        expect(await newsService.getNewsById('nope')).toBeUndefined();
    });

    it('returns the most recent items first, limited', async () => {
        fetchMock.mockReturnValueOnce(json(rows));
        const recent = await newsService.getRecentNews(2);
        expect(recent.map((n) => n.id)).toEqual(['b', 'c']);
    });
});
