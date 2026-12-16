import { Link } from '../components/common/LocalizedLink';
import { useTranslation } from 'react-i18next';
import { usePageMeta } from '../lib/usePageMeta';

const NotFound = () => {
    const { t } = useTranslation();
    usePageMeta(`${t('notFound.title')} | CCIIRDC`);
    return (
        <section className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
            <p className="text-sm font-semibold text-emerald-700">404</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">{t('notFound.title')}</h1>
            <p className="mt-3 text-slate-600">{t('notFound.text')}</p>
            <Link to="/" className="mt-8 inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-6 py-2.5 font-semibold text-white hover:bg-emerald-800">
                {t('notFound.home')}
            </Link>
        </section>
    );
};
export default NotFound;
