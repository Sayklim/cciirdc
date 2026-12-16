import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/common/LocalizedLink';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Tag, Share2, ArrowRight, Shield, Clock, ChevronRight, FlaskConical, Sparkles } from 'lucide-react';
import { newsService } from '../services/newsService';
import { type NewsItem } from '../data/newsData';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const NewsDetail = () => {
    const { id } = useParams<{ id: string }>();
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [item, setItem] = useState<NewsItem | null>(null);
    const [relatedNews, setRelatedNews] = useState<NewsItem[]>([]);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchContent = async () => {
            if (id) {
                const found = await newsService.getNewsById(id);
                setItem(found || null);
                if (found) {
                    const all = await newsService.getAllNews({ summary: true });
                    setRelatedNews(all.filter(n => n.id !== found.id).slice(0, 2));
                }
            }
        };
        fetchContent();
        window.scrollTo(0, 0);
    }, [id]);

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!item) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="absolute inset-0 dot-grid opacity-40 z-0 pointer-events-none" />
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center relative z-10 p-12"
                >
                    <div className="h-24 w-24 rounded-[2rem] bg-emerald-950 flex items-center justify-center mx-auto mb-10 shadow-2xl border border-emerald-800">
                        <Shield className="h-10 w-10 text-emerald-400" />
                    </div>
                    <h2 className={cn("text-3xl font-black text-slate-900 mb-4 uppercase tracking-tight", isAmharic && "Amharic-font")}>
                        {t('pages.news.detail.not_found')}
                    </h2>
                    <p className="font-mono text-xs text-slate-500 uppercase tracking-widest mb-12">ERROR: News article not found</p>
                    <Link
                        to="/news"
                        className="btn-primary px-12 py-5 shadow-xl"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        {t('pages.news.detail.return_feed')}
                    </Link>
                </motion.div>
            </div>
        );
    }

    const paragraphs = (isAmharic && item.contentAm ? item.contentAm : item.content).split('\n\n');

    return (
        <div className="min-h-screen bg-white">
            
            {/* ── Cinematic Hero Header ── */}
            <div className="relative h-[65vh] bg-emerald-950 overflow-hidden">
                <motion.img
                    initial={{ scale: 1.1, opacity: 0 }}
                    animate={{ scale: 1, opacity: 0.5 }}
                    transition={{ duration: 2, ease: 'easeOut' }}
                    src={item.image}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/40 to-transparent" />
                <div className="absolute inset-0 dot-grid opacity-20" />
                
                <div className="absolute inset-0 flex flex-col justify-end pb-24">
                    <div className="compact-container relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <Link
                                to="/news"
                                className="inline-flex items-center text-amber-500 font-mono text-xs uppercase tracking-widest mb-12 hover:text-white transition-colors group"
                            >
                                <ArrowLeft className="mr-4 h-4 w-4 group-hover:-translate-x-2 transition-transform" />
                                {t('pages.news.detail.editorial')}
                            </Link>

                            <div className="flex flex-wrap items-center gap-6 mb-10">
                                <span className="inline-block px-5 py-1.5 bg-emerald-600 text-white font-mono text-xs font-black uppercase tracking-widest rounded-full shadow-lg">
                                    {item.category}
                                </span>
                                <div className="h-px w-16 bg-white/20 hidden sm:block" />
                                <div className="flex items-center gap-3 text-white/60">
                                    <Calendar className="h-4 w-4 text-amber-500" />
                                    <span className="font-mono text-xs font-black uppercase tracking-widest">{item.date}</span>
                                </div>
                            </div>

                            <h1 className={cn(
                                "font-black text-white leading-tight max-w-5xl",
                                isAmharic ? "Amharic-font text-4xl md:text-6xl leading-[1.2]" : "text-5xl md:text-7xl lg:text-8xl tracking-tighter"
                            )}>
                                {isAmharic && item.titleAm ? item.titleAm : item.title}
                            </h1>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className="compact-container py-24 lg:py-32 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">

                    {/* Left Column: Article Body */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="lg:col-span-8"
                    >
                        {/* Excerpt / Lead */}
                        {item.excerpt && (
                            <div className="mb-16 relative">
                                <div className="absolute -left-12 top-0 bottom-0 w-2 bg-amber-500 rounded-full hidden md:block" />
                                <p className={cn(
                                    "text-2xl md:text-3xl font-bold text-slate-900 leading-tight italic",
                                    isAmharic && "Amharic-font"
                                )}>
                                    "{isAmharic && item.excerptAm ? item.excerptAm : item.excerpt}"
                                </p>
                            </div>
                        )}

                        {/* Reading Meta Bar */}
                        <div className="flex flex-wrap items-center gap-10 mb-16 pb-10 border-b border-slate-100">
                            <div className="flex items-center gap-3 text-slate-500">
                                <Clock className="h-4 w-4 text-emerald-700" />
                                <span className="font-mono text-xs font-black uppercase tracking-widest text-slate-500">
                                    {Math.max(1, Math.ceil(paragraphs.join(' ').split(' ').length / 200))} MIN READ
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500">
                                <Tag className="h-4 w-4 text-emerald-700" />
                                <span className={cn("font-mono text-xs font-black uppercase tracking-widest text-emerald-700", isAmharic && "Amharic-font")}>
                                    CATEGORY: {item.category.toUpperCase()}
                                </span>
                            </div>
                            <div className="hidden sm:block flex-grow h-px bg-slate-50" />
                        </div>

                        {/* Body Paragraphs */}
                        <div className="space-y-12">
                            {paragraphs.map((para, i) => (
                                <motion.p
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className={cn(
                                        "text-slate-800 leading-relaxed text-lg md:text-xl font-medium",
                                        isAmharic ? "Amharic-font" : "font-sans"
                                    )}
                                >
                                    {para}
                                </motion.p>
                            ))}
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-24 pt-12 border-t border-slate-100 flex flex-wrap items-center justify-between gap-10">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleShare}
                                className="sci-card py-4 px-10 flex items-center gap-4 group bg-white border-emerald-50 hover:border-emerald-200 transition-all"
                            >
                                <Share2 className="h-4 w-4 text-emerald-700 group-hover:text-amber-500 transition-colors" />
                                <span className="font-mono text-xs font-black uppercase tracking-widest text-emerald-900">{copied ? 'Link Copied' : 'Share Article'}</span>
                            </motion.button>
                            
                            <Link
                                to="/news"
                                className={cn(
                                    "flex items-center gap-4 font-mono text-xs font-black text-slate-500 uppercase tracking-widest hover:text-emerald-700 transition-all group",
                                    isAmharic && "Amharic-font"
                                )}
                            >
                                {t('pages.news.detail.back_matrix')}
                                <ChevronRight className="h-4 w-4 group-hover:translate-x-3 transition-transform" />
                            </Link>
                        </div>

                        {/* Related News */}
                        {relatedNews.length > 0 && (
                            <div className="mt-40">
                                <header className="flex items-center gap-6 mb-12">
                                    <div className="h-px w-12 bg-emerald-600" />
                                    <h5 className="font-mono text-xs font-black text-slate-500 uppercase tracking-widest">Related News</h5>
                                    <div className="h-px flex-grow bg-slate-50" />
                                </header>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                                    {relatedNews.map((rel) => (
                                        <Link key={rel.id} to={`/news/${rel.id}`} className="group block h-full">
                                            <div className="sci-card p-0 overflow-hidden bg-white border-emerald-50 hover:shadow-2xl transition-all duration-700 h-full flex flex-col">
                                                <div className="h-48 overflow-hidden relative bg-emerald-950">
                                                    <img loading="lazy" decoding="async"
                                                        src={rel.image}
                                                        alt={rel.title}
                                                        className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110 opacity-70 group-hover:opacity-100"
                                                    />
                                                </div>
                                                <div className="p-8 pb-10 flex-grow">
                                                    <span className="font-mono text-xs font-black text-amber-700 uppercase tracking-widest mb-4 block">{rel.category}</span>
                                                    <h4 className={cn(
                                                        "font-black text-slate-900 text-xl leading-tight group-hover:text-emerald-700 transition-colors line-clamp-2 h-14",
                                                        isAmharic && "Amharic-font"
                                                    )}>
                                                        {isAmharic && rel.titleAm ? rel.titleAm : rel.title}
                                                    </h4>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>

                    {/* Right Column: Sticky Sidebar */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 }}
                        className="lg:col-span-4 lg:sticky lg:top-32"
                    >
                        <div className="space-y-10">
                            {/* Briefing CTA */}
                            <div className="sci-card p-10 bg-emerald-950 border-emerald-800 overflow-hidden group shadow-2xl relative">
                                <div className="absolute inset-0 dot-grid opacity-10 pointer-events-none" />
                                <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 blur-[100px] rounded-full" />
                                
                                <div className="relative z-10">
                                    <div className="h-16 w-16 bg-emerald-800 rounded-2xl flex items-center justify-center mb-10 shadow-xl border border-emerald-700/50">
                                        <Sparkles className="h-8 w-8 text-emerald-400" />
                                    </div>
                                    <h3 className={cn(
                                        "text-2xl font-black text-white mb-6 leading-tight",
                                        isAmharic && "Amharic-font"
                                    )}>
                                        {t('pages.news.detail.request_briefing')}
                                    </h3>
                                    <p className={cn(
                                        "text-sm text-emerald-200/50 font-medium mb-10 leading-relaxed",
                                        isAmharic && "Amharic-font"
                                    )}>
                                        {t('pages.news.detail.request_desc')}
                                    </p>
                                    <Link
                                        to="/contact"
                                        className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.3em] flex items-center justify-center group shadow-xl hover:bg-emerald-500 transition-all"
                                    >
                                        <span>REQUISITION</span>
                                        <ArrowRight className="ml-4 h-4 w-4 group-hover:translate-x-3 transition-transform" />
                                    </Link>
                                </div>
                            </div>

                            {/* System Context */}
                            <div className="sci-card p-10 bg-white border-emerald-50 shadow-lg">
                                <div className="flex items-center gap-4 mb-10">
                                    <div className="h-8 w-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-700">
                                        <FlaskConical className="h-4 w-4" />
                                    </div>
                                    <h4 className="font-mono text-xs font-black text-slate-500 uppercase tracking-widest">Article Details</h4>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        { label: 'Classification', value: item.category.toUpperCase(), accent: true },
                                        { label: 'Origin', value: 'CCIIRDC HQ', accent: false },
                                        { label: 'Release Date', value: item.date, accent: false },
                                        { label: 'Status', value: 'OFFICIAL', accent: true },
                                    ].map(({ label, value, accent }) => (
                                        <div key={label} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0">
                                            <span className={cn("text-xs font-bold text-slate-500 uppercase tracking-widest", isAmharic && "Amharic-font")}>{label}</span>
                                            <span className={cn(
                                                "font-mono text-xs font-black uppercase tracking-widest",
                                                accent ? 'text-emerald-700' : 'text-slate-500'
                                            )}>
                                                {value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="p-8 rounded-[2.5rem] bg-emerald-50/50 border border-emerald-100/50">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="h-2 w-2 bg-emerald-500 rounded-full opacity-60" />
                                    <span className="font-mono text-xs font-black uppercase tracking-widest text-emerald-800">Official Institutional Release</span>
                                </div>
                                <p className="font-mono text-xs text-emerald-700/60 uppercase italic leading-loose">
                                    CCIIRDC Headquarters <br/>
                                    Ministry of Industry
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default NewsDetail;
