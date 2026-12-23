import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useLocalizedNavigate } from '../lib/useLocalizedNavigate';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ i18n: { language: 'en' } }) }));

describe('useLocalizedNavigate', () => {
    it('returns the same function on every render (safe in effect dependency lists)', () => {
        const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter>{children}</MemoryRouter>;
        const { result, rerender } = renderHook(() => useLocalizedNavigate(), { wrapper });
        const first = result.current;
        rerender();
        rerender();
        expect(result.current).toBe(first);
    });
});
