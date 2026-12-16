import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { langFromPath, stripLang, localize, isPrivatePath } from '../lib/localePath';
import { Link } from '../components/common/LocalizedLink';

let language = 'en';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k, i18n: { language } }) }));

describe('localePath', () => {
    it('reads the language from the URL (Amharic is the unprefixed default)', () => {
        expect(langFromPath('/')).toBe('am');
        expect(langFromPath('/about')).toBe('am');
        expect(langFromPath('/en')).toBe('en');
        expect(langFromPath('/en/news/7')).toBe('en');
        expect(langFromPath('/english')).toBe('am');
    });
    it('strips the prefix', () => {
        expect(stripLang('/en')).toBe('/');
        expect(stripLang('/en/about')).toBe('/about');
        expect(stripLang('/about')).toBe('/about');
        expect(stripLang('/english')).toBe('/english');
    });
    it('localizes site paths only', () => {
        expect(localize('/about', 'en')).toBe('/en/about');
        expect(localize('/', 'en')).toBe('/en');
        expect(localize('/en/about', 'am')).toBe('/about');
        expect(localize('/en/about', 'en')).toBe('/en/about');
        expect(localize('/news/a b', 'en')).toBe('/en/news/a b');
        expect(localize('/admin', 'en')).toBe('/admin');
        expect(localize('/login', 'en')).toBe('/login');
        expect(localize('https://example.org/x', 'en')).toBe('https://example.org/x');
        expect(localize('#top', 'en')).toBe('#top');
        expect(isPrivatePath('/admin/users')).toBe(true);
        expect(isPrivatePath('/administrator')).toBe(false);
    });
});

describe('LocalizedLink', () => {
    it('keeps the English prefix on internal links and leaves staff links alone', () => {
        language = 'en';
        render(<MemoryRouter><Link to="/services">Services</Link><Link to="/admin">Admin</Link></MemoryRouter>);
        expect(screen.getByText('Services')).toHaveAttribute('href', '/en/services');
        expect(screen.getByText('Admin')).toHaveAttribute('href', '/admin');
    });
    it('uses plain paths in Amharic', () => {
        language = 'am';
        render(<MemoryRouter><Link to="/services">Services</Link></MemoryRouter>);
        expect(screen.getByText('Services')).toHaveAttribute('href', '/services');
    });
});
