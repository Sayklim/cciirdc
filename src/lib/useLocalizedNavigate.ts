import { useCallback } from 'react';
import { useNavigate, type NavigateOptions } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localize } from './localePath';

/**
 * useNavigate that keeps the visitor's language in string paths.
 * The returned function is stable between renders (it only changes with the language), so it is safe in effect
 * dependency lists; an unstable one made pages such as the service detail re-fetch on every render.
 */
export function useLocalizedNavigate() {
    const navigate = useNavigate();
    const { i18n } = useTranslation();
    const language = i18n.language;
    return useCallback(
        (to: string | number, options?: NavigateOptions) =>
            typeof to === 'number' ? navigate(to) : navigate(localize(to, language), options),
        [navigate, language],
    );
}
