import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Services from '../pages/Services';
import News from '../pages/News';
import FeaturedServices from '../components/home/FeaturedServices';
import type { ServiceItemWithMedia } from '../services/serviceService';

class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
vi.stubGlobal('IntersectionObserver', IO);
window.scrollTo = () => {};

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string, o?: { count?: number }) => (o?.count !== undefined ? `${key}:${o.count}` : key),
        i18n: { language: 'en' },
    }),
}));
vi.mock('../components/forms/MessageForm', () => ({ default: () => <div /> }));

const svc = (id: string, title: string, tag: string) => ({ id, title, titleAm: '', description: 'd', descriptionAm: '', category: 'c', tag, imageUrl: '/i.jpg', details: '', detailsAm: '' }) as unknown as ServiceItemWithMedia;
const services = [svc('s1', 'Plastic research', 'R&D'), svc('s2', 'Lab testing', 'Technical')];

vi.mock('../services/serviceService', () => ({
    serviceService: { getServiceContent: async () => ({ header: { title: 'Services', titleAm: '', subtitle: 'x', subtitleAm: '' }, items: [
        { id: 's1', title: 'Plastic research', titleAm: '', description: 'd', descriptionAm: '', category: 'c', tag: 'R&D', imageUrl: '/i.jpg', details: '', detailsAm: '' },
        { id: 's2', title: 'Lab testing', titleAm: '', description: 'd', descriptionAm: '', category: 'c', tag: 'Technical', imageUrl: '/i.jpg', details: '', detailsAm: '' },
    ] }) },
}));
vi.mock('../services/newsService', () => ({
    newsService: { getNewsContent: async () => ({ header: { title: 'News', titleAm: '', subtitle: '', subtitleAm: '' }, items: [
        { id: 'n1', title: 'Alpha lab opens', titleAm: '', category: 'Events', date: 'Jun 25, 2026', image: '/a.jpg', excerpt: '' },
        { id: 'n2', title: 'Beta report', titleAm: '', category: 'Research', date: 'May 04, 2025', image: '/b.jpg', excerpt: '' },
    ] }) },
}));

describe('Services filter', () => {
    it('filters cards by service type and marks the pressed filter', async () => {
        render(<MemoryRouter><Services /></MemoryRouter>);
        expect(await screen.findByRole('link', { name: 'Plastic research' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'serviceDetail.tags.technical' }));
        expect(screen.queryByRole('link', { name: 'Plastic research' })).toBeNull();
        expect(screen.getByRole('link', { name: 'Lab testing' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'serviceDetail.tags.technical' })).toHaveAttribute('aria-pressed', 'true');
    });
});

describe('News filters', () => {
    it('filters by category and by year', async () => {
        render(<MemoryRouter><News /></MemoryRouter>);
        await screen.findAllByText('Alpha lab opens');
        fireEvent.click(screen.getByRole('button', { name: 'Research' }));
        expect(screen.queryByText('Alpha lab opens')).toBeNull();
        expect(screen.getAllByText('Beta report').length).toBeGreaterThan(0);
        fireEvent.click(screen.getByRole('button', { name: 'serviceDetail.all' }));
        fireEvent.change(screen.getByLabelText('newsFilters.year'), { target: { value: '2026' } });
        expect(screen.queryByText('Beta report')).toBeNull();
    });
});

describe('FeaturedServices', () => {
    it('renders nothing without services and at most three cards with them', () => {
        const { container, rerender } = render(<MemoryRouter><FeaturedServices items={[]} /></MemoryRouter>);
        expect(container).toBeEmptyDOMElement();
        rerender(<MemoryRouter><FeaturedServices items={[...services, svc('s3', 'C', 'Support'), svc('s4', 'D', 'Support')]} /></MemoryRouter>);
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        expect(screen.getByRole('link', { name: 'Plastic research' })).toHaveAttribute('href', '/en/services/s1');
    });
});
