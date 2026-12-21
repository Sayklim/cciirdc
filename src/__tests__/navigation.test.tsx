import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: { language: 'en', changeLanguage: vi.fn() },
    }),
}));
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('../services/brandService', () => ({ brandService: { getBrandContent: () => new Promise(() => {}) } }));
vi.mock('../services/footerService', () => ({ footerService: { getFooterContent: () => new Promise(() => {}) } }));

const renderNav = () => render(<MemoryRouter initialEntries={['/en/about']}><Navbar /></MemoryRouter>);

describe('Navbar', () => {
    it('shows six main items on desktop plus one request-a-service button', () => {
        renderNav();
        const desktop = screen.getAllByRole('navigation')[0];
        expect(within(desktop).getAllByRole('link')).toHaveLength(6);
        expect(within(desktop).queryByText('nav.home')).toBeNull();
        expect(screen.getAllByRole('link', { name: 'nav.request_service' }).length).toBeGreaterThan(0);
    });

    it('marks the current page', () => {
        renderNav();
        const desktop = screen.getAllByRole('navigation')[0];
        expect(within(desktop).getByRole('link', { name: 'nav.about' })).toHaveAttribute('aria-current', 'page');
    });

    it('opens the full-screen phone menu, lists Home, and closes on Escape', async () => {
        renderNav();
        const toggle = screen.getByRole('button', { name: 'a11y.openMenu' });
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(toggle);
        const menu = document.getElementById('mobile-menu') as HTMLElement;
        expect(menu).toBeInTheDocument();
        expect(within(menu).getByRole('link', { name: 'nav.home' })).toBeInTheDocument();
        expect(document.body.style.overflow).toBe('hidden');
        fireEvent.keyDown(document, { key: 'Escape' });
        await waitFor(() => expect(document.getElementById('mobile-menu')).toBeNull());
        expect(document.body.style.overflow).not.toBe('hidden');
    });
});

describe('Footer', () => {
    it('has the four columns: about, services, resources and contact', () => {
        render(<MemoryRouter><Footer /></MemoryRouter>);
        for (const key of ['footer.col_about', 'footer.col_services', 'footer.col_resources', 'footer.contact_head']) {
            expect(screen.getByRole('heading', { level: 2, name: key })).toBeInTheDocument();
        }
        expect(screen.getByRole('link', { name: 'openData.title' })).toHaveAttribute('href', '/en/open-data');
    });
});

describe('Language button name', () => {
    it('starts with the visible text so voice control can say what it sees', () => {
        renderNav();
        for (const b of screen.getAllByRole('button', { name: /a11y\.language/ })) {
            expect(b.getAttribute('aria-label')?.startsWith(b.textContent?.trim() ?? '#')).toBe(true);
        }
    });
});
