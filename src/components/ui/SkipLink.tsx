import { useTranslation } from 'react-i18next';

/** First focusable element: lets keyboard and screen-reader users jump past the navigation. */
const SkipLink = () => {
    const { t } = useTranslation();
    return (
        <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-emerald-800 focus:shadow-xl"
        >
            {t('a11y.skip')}
        </a>
    );
};
export default SkipLink;
