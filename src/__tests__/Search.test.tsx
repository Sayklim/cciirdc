import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Search, { Highlighted } from '../pages/Search';
import type { SearchResponse } from '../services/searchService';

let language = 'en';
vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (k: string, o?: Record<string, unknown>) => (o ? `${k}${JSON.stringify(o)}` : k), i18n: { language } }),
}));
const search = vi.fn();
vi.mock('../services/searchService', async () => ({
    ...(await vi.importActual<typeof import('../services/searchService')>('../services/searchService')),
    searchService: { search: (p: unknown) => search(p) },
}));

const result = (id: string, title: string, over = {}) => ({
    type: 'news' as const, id, title, titleEn: title, titleAm: null, snippet: null, image: null, category: 'R&D', date: 'March 1, 2026', path: `/news/${id}`, ...over,
});
const response = (results: ReturnType<typeof result>[], over: Partial<SearchResponse> = {}): SearchResponse => ({ query: 'cement', total: results.length, partial: false, results, ...over });
const renderAt = (url: string) => render(<MemoryRouter initialEntries={[url]}><Search /></MemoryRouter>);

beforeEach(() => { search.mockReset(); language = 'en'; });

describe('Highlighted', () => {
    it('marks ranges and never interprets text as HTML', () => {
        const { container } = render(<Highlighted text={'a <b>cement</b> x'} matches={[[5, 11]]} />);
        expect(container.querySelectorAll('mark')).toHaveLength(1);
        expect(container.querySelector('mark')).toHaveTextContent('cement');
        expect(container.querySelector('b')).toBeNull();          // the literal "<b>" stays text
        expect(container).toHaveTextContent('a <b>cement</b> x');
    });
    it('ignores out-of-range or overlapping ranges instead of crashing', () => {
        const { container } = render(<Highlighted text="short" matches={[[2, 4], [3, 99], [1, 2]]} />);
        expect(container.querySelectorAll('mark')).toHaveLength(1);
    });
});

describe('Search page', () => {
    it('searches the term from the address and lists results with highlighted excerpts and links', async () => {
        search.mockResolvedValue(response([result('n1', 'Cement trial', { snippet: { text: 'A new cement blend', matches: [[6, 12]] } })]));
        renderAt('/search?q=cement');
        expect(await screen.findByRole('link', { name: 'Cement trial' })).toHaveAttribute('href', '/en/news/n1');
        expect(document.querySelector('mark')).toHaveTextContent('cement');
        expect(search).toHaveBeenCalledWith(expect.objectContaining({ q: 'cement', lang: 'en' }));
        expect(screen.getByText(/search.resultsCount/)).toBeInTheDocument();
    });

    it('says so when nothing is found and offers help', async () => {
        search.mockResolvedValue(response([], { total: 0 }));
        renderAt('/search?q=zzzz');
        expect(await screen.findByText(/search.noResults/)).toBeInTheDocument();
        expect(screen.getByText('search.tryAgain')).toBeInTheDocument();
    });

    it('shows a clear error when the server cannot be reached', async () => {
        search.mockRejectedValue(new Error('down'));
        renderAt('/search?q=cement');
        expect(await screen.findByRole('alert')).toHaveTextContent('search.error');
    });

    it('explains partial matches', async () => {
        search.mockResolvedValue(response([result('n1', 'One')], { partial: true }));
        renderAt('/search?q=cement spaceship');
        expect(await screen.findByText('search.partial')).toBeInTheDocument();
    });

    it('does not search for fewer than 2 characters', () => {
        renderAt('/search?q=a');
        expect(screen.getByText('search.tooShort')).toBeInTheDocument();
        expect(search).not.toHaveBeenCalled();
    });

    it('filters by type and loads more results', async () => {
        const first = Array.from({ length: 10 }, (_, i) => result(`n${i}`, `Item ${i}`));
        search.mockResolvedValueOnce(response(first, { total: 12 }));
        renderAt('/search?q=cement');
        await screen.findByText('Item 0');
        search.mockResolvedValueOnce(response([result('n10', 'Item 10'), result('n11', 'Item 11')], { total: 12 }));
        fireEvent.click(screen.getByRole('button', { name: /search.loadMore/ }));
        expect(await screen.findByText('Item 11')).toBeInTheDocument();
        expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 10 }));

        search.mockResolvedValueOnce(response([], { total: 0 }));
        fireEvent.click(screen.getByRole('button', { name: 'search.types.service' }));
        await waitFor(() => expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'service' })));
    });

    it('submitting the form searches for the typed words', async () => {
        search.mockResolvedValue(response([result('n1', 'Adhesives')], { query: 'adhesives' }));
        renderAt('/search');
        fireEvent.change(screen.getByLabelText('search.label'), { target: { value: 'adhesives' } });
        fireEvent.submit(screen.getByRole('search'));
        expect(await screen.findByRole('link', { name: 'Adhesives' })).toBeInTheDocument();
        expect(search).toHaveBeenCalledWith(expect.objectContaining({ q: 'adhesives' }));
    });

    it('asks the server for Amharic titles when the site is in Amharic', async () => {
        language = 'am';
        search.mockResolvedValue(response([]));
        renderAt('/search?q=ሲሚንቶ');
        await waitFor(() => expect(search).toHaveBeenCalledWith(expect.objectContaining({ q: 'ሲሚንቶ', lang: 'am' })));
    });
});
