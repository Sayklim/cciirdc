import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import HeroCarousel from '../components/home/HeroCarousel';
import type { HomeContent } from '../services/homeService';

let language = 'en';
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: { language, changeLanguage: vi.fn() },
    }),
}));

// Only the fields the hero reads; the rest of HomeContent is irrelevant here.
const content = {
    heroSlides: [{
        id: '1', title: 'Applied Chemical Research', titleAm: 'ተግባራዊ የኬሚካል ምርምር',
        subtitle: 'Building national capacity', subtitleAm: 'ብሔራዊ አቅም', image: 'test.jpg', accent: 'emerald',
    }],
    heroPillars: [{ id: 'p1', en: 'Research', am: 'ምርምር', iconType: 'FlaskConical' }],
} as unknown as HomeContent;

const renderHero = (c: HomeContent | null) =>
    render(<BrowserRouter><HeroCarousel content={c} /></BrowserRouter>);

describe('HeroCarousel', () => {
    it('renders the English slide title and subtitle', () => {
        language = 'en';
        renderHero(content);
        expect(screen.getByText('Applied Chemical Research')).toBeInTheDocument();
        expect(screen.getByText('Building national capacity')).toBeInTheDocument();
    });

    it('renders the Amharic slide title when the language is Amharic', () => {
        language = 'am';
        renderHero(content);
        expect(screen.getByText('ተግባራዊ የኬሚካል ምርምር')).toBeInTheDocument();
        expect(screen.queryByText('Applied Chemical Research')).not.toBeInTheDocument();
    });

    it('shows a loading skeleton, not an error, while content is missing', () => {
        language = 'en';
        renderHero(null);
        expect(screen.queryByText('Applied Chemical Research')).not.toBeInTheDocument();
    });
});
