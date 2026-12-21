import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Downloads from '../pages/Downloads';
import Gallery from '../pages/Gallery';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string, o?: { count?: number; title?: string }) => (o?.title ? `${key}:${o.title}` : o?.count !== undefined ? `${key}:${o.count}` : key),
        i18n: { language: 'en' },
    }),
}));
vi.mock('../services/resourceService', () => ({
    resourceService: {
        getResourceContent: async () => ({
            header: { title: 'Resources', titleAm: '', subtitle: 'Docs', subtitleAm: '' },
            items: [
                { id: 'a', title: 'Quality Standard', titleAm: 'የጥራት ደረጃ', type: 'PDF', size: '2 MB', date: '2025-01-01', url: '/a.pdf' },
                { id: 'b', title: 'Roadmap', titleAm: 'የመንገድ ካርታ', type: 'DOCX', size: '1 MB', date: '2025-02-01', url: '/b.docx' },
            ],
        }),
    },
}));
vi.mock('../services/galleryService', () => ({
    galleryService: {
        getGalleryContent: async () => ({
            header: { title: 'Gallery', titleAm: '', subtitle: 's', subtitleAm: '', categories: [
                { id: 'ALL', label: 'All', labelAm: 'ሁሉም' }, { id: 'EVENT', label: 'Events', labelAm: 'ኩነቶች' },
            ] },
            items: [{ id: 'g1', title: 'Opening day', titleAm: '', description: 'The lab opening', descriptionAm: '', category: 'EVENT', date: '2025-03-03', imageUrl: '/x.jpg', location: 'Addis Ababa' }],
        }),
    },
}));

describe('Downloads page', () => {
    it('has a labelled search, a data table and named download links', async () => {
        render(<MemoryRouter><Downloads /></MemoryRouter>);
        expect(await screen.findByRole('table')).toBeInTheDocument();
        expect(screen.getByLabelText('pages.downloads.search_label')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'pages.downloads.download_file:Quality Standard' })).toHaveAttribute('href', '/a.pdf');
    });

    it('filters by title in either language', async () => {
        render(<MemoryRouter><Downloads /></MemoryRouter>);
        await screen.findByRole('table');
        fireEvent.change(screen.getByLabelText('pages.downloads.search_label'), { target: { value: 'የመንገድ' } });
        expect(screen.queryByText('Quality Standard')).toBeNull();
        expect(screen.getByText('Roadmap')).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('pages.downloads.records_found:1');
    });
});

describe('Gallery page', () => {
    it('opens an item from a real button, shows it in a dialog and closes on Escape', async () => {
        render(<MemoryRouter><Gallery /></MemoryRouter>);
        const tile = await screen.findByRole('button', { name: 'Opening day' });
        fireEvent.click(tile);
        expect(screen.getByRole('dialog', { name: 'Opening day' })).toBeInTheDocument();
        fireEvent.keyDown(document, { key: 'Escape' });
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });

    it('marks the active category filter', async () => {
        render(<MemoryRouter><Gallery /></MemoryRouter>);
        await screen.findByRole('button', { name: 'Opening day' });
        expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('button', { name: 'Events' })).toHaveAttribute('aria-pressed', 'false');
    });
});
