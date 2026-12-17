import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import OpenData from '../pages/OpenData';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string, o?: Record<string, unknown>) => (o ? `${k}${JSON.stringify(o)}` : k), i18n: { language: 'en' } }) }));
const catalogFn = vi.hoisted(() => vi.fn());
vi.mock('../services/openDataService', () => ({ openDataService: { catalog: catalogFn } }));

const catalog = (license: string | null) => ({ license, datasets: [{ id: 'news', title: 'News and announcements', columns: ['id', 'title_en'], json: 'https://x.example/api/open-data/news.json', csv: 'https://x.example/api/open-data/news.csv' }] });
beforeEach(() => catalogFn.mockReset());

describe('OpenData page', () => {
    it('links each dataset as CSV and JSON on the same site and says when no licence exists', async () => {
        catalogFn.mockResolvedValue(catalog(null));
        render(<MemoryRouter><OpenData /></MemoryRouter>);
        expect(await screen.findByText('News and announcements')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'CSV' })).toHaveAttribute('href', '/api/open-data/news.csv');
        expect(screen.getByRole('link', { name: 'JSON' })).toHaveAttribute('href', '/api/open-data/news.json');
        expect(screen.getByText('openData.noLicence')).toBeInTheDocument();
    });
    it('shows the licence when the institution has set one', async () => {
        catalogFn.mockResolvedValue(catalog('CC BY 4.0'));
        render(<MemoryRouter><OpenData /></MemoryRouter>);
        expect(await screen.findByText(/openData.licence/)).toHaveTextContent('CC BY 4.0');
    });
    it('shows an error when the catalog cannot be loaded', async () => {
        catalogFn.mockResolvedValue(null); // the service reports a failed load as null
        render(<MemoryRouter><OpenData /></MemoryRouter>);
        expect(await screen.findByRole('alert')).toHaveTextContent('openData.error');
    });
});
