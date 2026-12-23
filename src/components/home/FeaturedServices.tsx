import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { Link } from '../common/LocalizedLink';
import { pickLang, cn } from '../../lib/utils';
import type { ServiceItemWithMedia } from '../../services/serviceService';

const TAG_KEYS: Record<string, string> = { 'R&D': 'rd', Technical: 'technical', Capacity: 'capacity', Support: 'support' };

/** Up to three published services, taken from the services list; renders nothing when there are none. */
const FeaturedServices = ({ items }: { items: ServiceItemWithMedia[] | undefined }) => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    if (!items || items.length === 0) return null;
    const shown = items.slice(0, 3);

    return (
        <section aria-labelledby="featured-services" className="bg-slate-50 py-16 lg:py-20">
            <div className="compact-container">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <h2 id="featured-services" className={cn('text-3xl font-bold text-slate-900 md:text-4xl', isAmharic && 'Amharic-font leading-[1.3]')}>
                        {t('homeSections.featuredServices')}
                    </h2>
                    <Link to="/services" className={cn('inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-800 underline', isAmharic && 'Amharic-font')}>
                        {t('footer.all_services')}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
                <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {shown.map((s) => {
                        const title = pickLang(isAmharic, s.titleAm, s.title);
                        const tag = TAG_KEYS[s.tag] ? t(`serviceDetail.tags.${TAG_KEYS[s.tag]}`) : s.tag;
                        return (
                            <li key={s.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
                                {s.imageUrl && (
                                    <img src={s.imageUrl} alt="" width={600} height={300} loading="lazy" decoding="async" className="aspect-[2/1] w-full bg-slate-100 object-cover" />
                                )}
                                <div className="flex flex-1 flex-col p-5">
                                    <p className={cn('mb-2 text-sm font-semibold text-emerald-800', isAmharic && 'Amharic-font')}>{tag}</p>
                                    <h3 className={cn('mb-2 text-lg font-bold leading-snug text-slate-900', isAmharic && 'Amharic-font')}>
                                        <Link to={`/services/${s.id}`} className="hover:text-emerald-800 hover:underline">{title}</Link>
                                    </h3>
                                    <p className={cn('line-clamp-3 text-base leading-relaxed text-slate-700', isAmharic && 'Amharic-font leading-[1.7]')}>
                                        {pickLang(isAmharic, s.descriptionAm, s.description)}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
};

export default FeaturedServices;
