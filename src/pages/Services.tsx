import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from '../components/common/LocalizedLink';
import {
    Shield,
    Database,
    Activity,
    Settings,
    Zap,
    ShieldCheck,
    Microscope,
    ChevronRight,
    ArrowUpRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Skeleton, LoadingRegion } from '../components/ui/Skeleton';
import MessageForm from '../components/forms/MessageForm';
import { serviceService, type ServiceContent } from '../services/serviceService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Services = () => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [content, setContent] = useState<ServiceContent | null>(null);
    const [activeTag, setActiveTag] = useState('ALL');

    useEffect(() => {
        const fetchContent = async () => {
            const data = await serviceService.getServiceContent({ summary: true });
            setContent(data);
        };
        fetchContent();
        window.scrollTo(0, 0);
    }, []);

    const getIcon = (tag: string) => {
        switch (tag) {
            case 'R&D': return <Microscope className="h-8 w-8" />;
            case 'Technical': return <Settings className="h-8 w-8" />;
            case 'Capacity': return <Zap className="h-8 w-8" />;
            case 'Support': return <ShieldCheck className="h-8 w-8" />;
            default: return <Activity className="h-8 w-8" />;
        }
    };

    const isReady = !!content;
    const TAG_KEYS: Record<string, string> = { 'R&D': 'rd', Technical: 'technical', Capacity: 'capacity', Support: 'support' };
    const presentTags = Array.from(new Set((content?.items ?? []).map(i => i.tag).filter(Boolean)));
    const visibleItems = (content?.items ?? []).filter(i => activeTag === 'ALL' || i.tag === activeTag);
    const tagLabel = (tag: string) => TAG_KEYS[tag] ? t(`serviceDetail.tags.${TAG_KEYS[tag]}`) : tag;

    return (
        <div className="min-h-screen bg-white">
            
            {/* ── Header ── */}
            <section className="bg-emerald-50/60 pb-10 pt-28 lg:pb-14 lg:pt-36">
                <div className="compact-container">
                    <h1 className={cn(
                        'mb-4 font-bold leading-tight text-slate-900',
                        isAmharic ? 'Amharic-font text-3xl md:text-4xl lg:text-5xl' : 'text-4xl md:text-5xl tracking-tight'
                    )}>
                        {isReady ? pickLang(isAmharic, content.header.titleAm, content.header.title) : t('pages.services.title')}
                    </h1>
                    <p className={cn('mb-6 min-h-[3.75rem] max-w-2xl text-lg leading-relaxed text-slate-700', isAmharic && 'Amharic-font')}>
                        {isReady ? pickLang(isAmharic, content.header.subtitleAm, content.header.subtitle) : '\u00a0'}
                    </p>
                    <Link
                        to="/contact"
                        className={cn('inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-700 px-7 text-base font-semibold text-white hover:bg-emerald-800', isAmharic && 'Amharic-font')}
                    >
                        {t('nav.request_service')}
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
            </section>

            {/* ── Service Matrix Grid ── */}
            <section id="matrix" className="py-12 lg:py-16 relative bg-slate-50/50">
                <div className="compact-container relative z-10">
                    <header className="mb-24 text-center max-w-2xl mx-auto">
                        <div className="badge-green mx-auto mb-6">
                            <span className={cn('font-mono text-xs', isAmharic && 'Amharic-font text-xs')}>
                                {isAmharic ? "አገልግሎቶች" : "Our Services"}
                            </span>
                        </div>
                         <h2 className={cn(
                            "font-bold text-slate-900 leading-tight mb-6",
                            isAmharic ? "Amharic-font text-4xl md:text-5xl leading-[1.2]" : "text-4xl md:text-5xl lg:text-6xl tracking-tight"
                        )}>
                            {isAmharic ? "ተቋማዊ የአገልግሎት ማውጫ" : "Institutional Service Portfolio"}
                        </h2>
                        <div className="h-1.5 w-20 bg-gradient-to-r from-emerald-600 to-teal-500 mx-auto rounded-full" />
                    </header>

                    {!isReady && <div aria-hidden="true" className="mb-10 min-h-11" />}
                    {isReady && presentTags.length > 1 && (
                        <div role="group" aria-label={t('serviceDetail.filterLabel')} className="mb-10 flex flex-wrap justify-center gap-2">
                            {['ALL', ...presentTags].map(tag => (
                                <button
                                    key={tag}
                                    type="button"
                                    aria-pressed={activeTag === tag}
                                    onClick={() => setActiveTag(tag)}
                                    className={cn(
                                        'min-h-11 rounded-xl border px-5 text-sm font-semibold transition-colors',
                                        activeTag === tag ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300',
                                        isAmharic && 'Amharic-font'
                                    )}
                                >
                                    {tag === 'ALL' ? t('serviceDetail.all') : tagLabel(tag)}
                                </button>
                            ))}
                        </div>
                    )}
                    {isReady && (
                        <p role="status" className="sr-only">{t('serviceDetail.count', { count: visibleItems.length })}</p>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {isReady ? visibleItems.map((service, i) => (
                            <motion.div
                                key={service.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: (i % 3) * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                className="group sci-card p-0 flex flex-col hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 bg-white"
                            >
                                <Link to={`/services/${service.id}`} aria-label={pickLang(isAmharic, service.titleAm, service.title)} className="absolute inset-0 z-30" />
                                
                                <div className="h-72 relative overflow-hidden bg-slate-100">
                                    {service.imageUrl ? (
                                        <img loading="lazy" decoding="async" src={service.imageUrl} className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" alt="" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-emerald-100 group-hover:text-emerald-200 transition-colors duration-1000">
                                            <div className="scale-[4] transform group-hover:rotate-12 transition-transform duration-1000">
                                                {getIcon(service.tag)}
                                            </div>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent" />
                                    
                                    <div className="absolute top-6 right-6 z-20">
                                        <div className="h-12 w-12 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 text-emerald-700 shadow-xl group-hover:bg-emerald-600 group-hover:text-white transition-all transform group-hover:rotate-12">
                                            <ArrowUpRight className="h-6 w-6" />
                                        </div>
                                    </div>
                                    <div className="absolute bottom-6 left-6 z-20">
                                        <span className={cn(
                                            "inline-block px-4 py-1.5 rounded-xl bg-emerald-700 text-white font-mono text-xs font-bold shadow-lg",
                                            isAmharic && "Amharic-font"
                                        )}>
                                            {service.category}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-10 flex-grow flex flex-col">
                                    <div className="mb-8 flex items-center justify-between">
                                        <div className="h-14 w-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-700 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                                            {getIcon(service.tag)}
                                        </div>
                                    </div>

                                    <h3 className={cn(
                                        "font-bold text-slate-900 leading-tight group-hover:text-emerald-700 transition-colors mb-6",
                                        isAmharic ? "Amharic-font text-2xl" : "text-3xl tracking-tight"
                                    )}>
                                        {pickLang(isAmharic, service.titleAm, service.title)}
                                    </h3>

                                    <p className={cn(
                                        "text-base text-slate-500 font-medium leading-relaxed mb-8 line-clamp-3",
                                        isAmharic && "Amharic-font text-lg leading-relaxed"
                                    )}>
                                        {pickLang(isAmharic, service.descriptionAm, service.description)}
                                    </p>

                                    <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                                        <span className={cn("font-mono text-xs text-emerald-700 font-bold", isAmharic && "Amharic-font")}>
                                            {service.tag}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        )) : (
                            <LoadingRegion label={t('ui.loading')} className="contents">
                                {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-[420px] rounded-3xl" />)}
                            </LoadingRegion>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Requisition Briefing Section ── */}
            <section className="py-16 lg:py-20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-50 blur-[100px] rounded-full translate-x-1/2 pointer-events-none" />
                
                <div className="compact-container relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="sci-card p-0 rounded-[3.5rem] overflow-hidden border border-emerald-100 shadow-[0_40px_100px_rgba(6,95,70,0.1)]"
                    >
                        <div className="lg:flex">
                            <div className="lg:w-1/2 p-12 md:p-20 flex flex-col justify-center bg-white">
                                <div className="badge-green mb-10 w-fit">
                                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                                    <span className={cn('font-mono text-xs', isAmharic && 'Amharic-font text-xs')}>
                                        {isAmharic ? 'የጥያቄ ፕሮቶኮል' : 'Technical Inquiry'}
                                    </span>
                                </div>

                                <h2 className={cn(
                                    "font-bold text-slate-900 leading-[0.9] mb-10",
                                    isAmharic ? "Amharic-font text-4xl md:text-6xl" : "text-5xl md:text-7xl lg:text-8xl tracking-tight"
                                )}>
                                    {isAmharic ? "የቴክኒክ ጥያቄ" : "Technical Inquiry"} <br /><span className="text-emerald-700">{isAmharic ? "ያቅርቡ" : "Submission"}</span>
                                </h2>
                                <p className={cn("text-lg text-slate-500 font-medium leading-relaxed mb-12 max-w-lg", isAmharic && "Amharic-font text-xl")}>
                                    {t('pages.services.form_desc')}
                                </p>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                    <div className="flex items-center gap-5 group">
                                        <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-md">
                                            <Shield className="h-5 w-5" />
                                        </div>
                                        <span className={cn("font-mono text-xs text-slate-800 font-bold", isAmharic && "Amharic-font")}>
                                            {isAmharic ? 'ደህንነቱ የተጠበቀ' : 'SECURE CHANNEL'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-5 group">
                                        <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-md">
                                            <Database className="h-5 w-5" />
                                        </div>
                                        <span className={cn("font-mono text-xs text-slate-800 font-bold", isAmharic && "Amharic-font")}>
                                            {isAmharic ? 'መረጃ ጥበቃ' : 'DATA PROTECTION'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:w-1/2 p-12 md:p-20 bg-slate-50/50 border-l border-slate-100">
                                {isReady ? (
                                    <MessageForm
                                        kind="service_request"
                                        withOrganization
                                        serviceOptions={content.items.map(item => ({ value: item.id, label: isAmharic ? item.titleAm || item.title : item.title }))}
                                        labels={{
                                            name: isAmharic ? 'ሙሉ ስም' : 'Full name',
                                            email: isAmharic ? 'ኢሜይል' : 'Email',
                                            organization: isAmharic ? 'የተቋም ስም' : 'Institutional name',
                                            jobTitle: isAmharic ? 'የስራ መደብ' : 'Job title',
                                            service: isAmharic ? 'አገልግሎት' : 'Service',
                                            message: isAmharic ? 'ጥያቄዎ' : 'Your inquiry',
                                            submit: t('pages.services.send_requisition', 'Send Inquiry'),
                                        }}
                                    />
                                ) : (
                                    <Skeleton className="h-14 w-full rounded-2xl" />
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Services;
