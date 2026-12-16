import { describe, it, expect } from 'vitest';
import { newsService } from '../services/newsService';

describe('newsService', () => {
    it('should return all news items', async () => {
        const news = await newsService.getAllNews();
        expect(news.length).toBeGreaterThan(0);
        expect(news[0]).toHaveProperty('id');
        expect(news[0]).toHaveProperty('title');
    });

    it('should return news items by id', async () => {
        const allNews = await newsService.getAllNews();
        const firstId = allNews[0].id;
        const item = await newsService.getNewsById(firstId);
        expect(item).toBeDefined();
        expect(item?.id).toBe(firstId);
    });

    it('should return undefined for non-existent id', async () => {
        const item = await newsService.getNewsById('non-existent');
        expect(item).toBeUndefined();
    });

    it('should return limited recent news', async () => {
        const limit = 2;
        const recentNews = await newsService.getRecentNews(limit);
        expect(recentNews.length).toBeLessThanOrEqual(limit);
    });
});
