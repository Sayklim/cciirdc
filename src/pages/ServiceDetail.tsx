import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/common/LocalizedLink';
import { useLocalizedNavigate } from '../lib/useLocalizedNavigate';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { serviceService, type ServiceItemWithMedia } from '../services/serviceService';
import Breadcrumb from '../components/ui/Breadcrumb';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const TAG_KEYS: Record<string, string> = { 'R&D': 'rd', Technical: 'technical', Capacity: 'capacity', Support: 'support' };

const ServiceDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useLocalizedNavigate();
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [item, setItem] = useState<ServiceItemWithMedia | null>(null);

    useEffect(() => {
        const fetchItem = async () => {
            if (id) {
                const found = await serviceService.getServiceById(id);
                if (found) {
                    setItem(found);
                } else {
                    navigate('/services');
                }
            }
        };
        fetchItem();
        window.scrollTo(0, 0);
    }, [id, navigate]);

    if (!item) return (
        <div className="flex min-h-screen items-center justify-center bg-white" role="status">
            <span className="sr-only">{t('ui.loading')}</span>
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" aria-hidden="true" />
        </div>
    );

    const title = pickLang(isAmharic, item.titleAm, item.title);
    const tagKey = TAG_KEYS[item.tag];
    const tagLabel = tagKey ? t(`serviceDetail.tags.${tagKey}`) : item.tag;

    return (
        <div className="min-h-screen bg-white">
            <div className="bg-emerald-950 pt-24 lg:pt-28">
                <div className="compact-container">
                    <Breadcrumb
                        tone="light"
                        label={t('ui.breadcrumb')}
                        items={[{ label: t('ui.home'), to: '/' }, { label: t('nav.services'), to: '/services' }, { label: title }]}
                    />
                </div>
                <div className="compact-container pb-10 pt-4 lg:pb-14">
                    <p className={cn('mb-3 inline-block rounded-full bg-emerald-800 px-4 py-1.5 text-sm font-semibold text-white', isAmharic && 'Amharic-font')}>
                        {tagLabel}
                    </p>
                    <h1 className={cn(
                        'max-w-4xl font-bold leading-tight text-white',
                        isAmharic ? 'Amharic-font text-3xl md:text-4xl lg:text-5xl' : 'text-3xl md:text-4xl lg:text-5xl tracking-tight'
                    )}>
                        {title}
                    </h1>
                </div>
            </div>

            <div className="compact-container py-10 lg:py-14">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
                    <div className="space-y-8 lg:col-span-8">
                        {item.imageUrl && (
                            <img
                                src={item.imageUrl}
                                alt=""
                                width={1200}
                                height={600}
                                decoding="async"
                                className="aspect-[2/1] w-full rounded-2xl bg-slate-100 object-cover"
                            />
                        )}
                        <section aria-labelledby="svc-summary">
                            <h2 id="svc-summary" className={cn('mb-3 text-2xl font-bold text-slate-900', isAmharic && 'Amharic-font')}>
                                {t('serviceDetail.about')}
                            </h2>
                            <p className={cn('max-w-[70ch] text-lg leading-relaxed text-slate-800', isAmharic && 'Amharic-font leading-[1.8]')}>
                                {pickLang(isAmharic, item.descriptionAm, item.description)}
                            </p>
                        </section>
                        {(item.details || item.detailsAm) && (
                            <section aria-labelledby="svc-details">
                                <h2 id="svc-details" className={cn('mb-3 text-2xl font-bold text-slate-900', isAmharic && 'Amharic-font')}>
                                    {t('serviceDetail.details')}
                                </h2>
                                <div className={cn('max-w-[70ch] whitespace-pre-line text-base leading-relaxed text-slate-700', isAmharic && 'Amharic-font leading-[1.8]')}>
                                    {pickLang(isAmharic, item.detailsAm, item.details)}
                                </div>
                            </section>
                        )}
                    </div>

                    <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
                        <div className="rounded-2xl bg-emerald-950 p-6 text-white">
                            <h2 className={cn('mb-2 text-xl font-bold text-white', isAmharic && 'Amharic-font')}>{t('serviceDetail.requestTitle')}</h2>
                            <p className={cn('mb-5 text-base leading-relaxed text-emerald-100', isAmharic && 'Amharic-font')}>{t('serviceDetail.requestText')}</p>
                            <dl className="mb-5 space-y-2 text-sm">
                                <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                                    <dt className="text-emerald-200">{t('serviceDetail.type')}</dt>
                                    <dd className={cn('font-semibold', isAmharic && 'Amharic-font')}>{tagLabel}</dd>
                                </div>
                            </dl>
                            <Link
                                to="/contact"
                                className={cn('flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-base font-semibold text-emerald-950 hover:bg-amber-400', isAmharic && 'Amharic-font')}
                            >
                                {t('nav.request_service')}
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>
                    </aside>
                </div>

                <p className="mt-10">
                    <Link to="/services" className={cn('inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-800 underline', isAmharic && 'Amharic-font')}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        {t('serviceDetail.back')}
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default ServiceDetail;
