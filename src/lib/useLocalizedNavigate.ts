import { useNavigate, type NavigateOptions } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localize } from './localePath';

/** useNavigate that keeps the visitor's language in string paths. */
export function useLocalizedNavigate() {
    const navigate = useNavigate();
    const { i18n } = useTranslation();
    return (to: string | number, options?: NavigateOptions) =>
        typeof to === 'number' ? navigate(to) : navigate(localize(to, i18n.language), options);
}
