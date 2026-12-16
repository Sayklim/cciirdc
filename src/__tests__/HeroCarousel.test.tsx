import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeroCarousel from '../components/home/HeroCarousel';
import { BrowserRouter } from 'react-router-dom';

// Mock useTranslation
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: { language: 'en', changeLanguage: vi.fn() }
    })
}));

const mockContent = {
    heroSlides: [
        { title: 'hero.title', titleAm: 'ርዕስ', image: 'test.jpg' }
    ],
    headlines: [
        'TIDRC transitions to new quality protocols'
    ]
};

describe('HeroCarousel', () => {
    it('renders hero titles', () => {
        render(
            <BrowserRouter>
                <HeroCarousel content={mockContent} />
            </BrowserRouter>
        );
        // t('hero.title') doesn't apply to the raw content title
        expect(screen.getByText(/hero.title/i)).toBeInTheDocument();
    });

    it('renders headlines in feed', () => {
        render(
            <BrowserRouter>
                <HeroCarousel content={mockContent} />
            </BrowserRouter>
        );
        expect(screen.getByText(/TIDRC transitions/i)).toBeInTheDocument();
    });
});
