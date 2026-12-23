import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from '../components/common/LocalizedLink';
import { ArrowRight, Calendar, Binary } from 'lucide-react';
import { newsService, type NewsContent } from '../services/newsService';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { TextField, SelectField } from '../components/ui/Field';
import { Skeleton, LoadingRegion } from '../components/ui/Skeleton';

const PAGE_SIZE = 9;

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const News = () => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [content, setContent] = useState<NewsContent | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [category, setCategory] = useState('ALL');
    const [year, setYear] = useState('ALL');

    useEffect(() => {
        const fetchContent = async () => {
            const data = await newsService.getNewsContent({ summary: true });
            setContent(data);
        };
        fetchContent();
        window.scrollTo(0, 0);
    }, []);

    const isReady = !!content;

    const yearOf = (d: string) => (d.match(/\b(19|20)\d{2}\b/) || [''])[0];
    const q = searchQuery.trim().toLowerCase();
    const categories = Array.from(new Set((content?.items ?? []).map(i => i.category).filter(Boolean)));
    const years = Array.from(new Set((content?.items ?? []).map(i => yearOf(i.date)).filter(Boolean))).sort().reverse();
    const filtersActive = !!q || category !== 'ALL' || year !== 'ALL';
    const filteredNews = (content?.items ?? []).filter(item =>
        (!q || item.title.toLowerCase().includes(q) || (item.titleAm ?? '').toLowerCase().includes(q)) &&
        (category === 'ALL' || item.category === category) &&
        (year === 'ALL' || yearOf(item.date) === year)
    );

    const featuredNews = filteredNews[0];
    const gridItems = filteredNews.slice(filtersActive ? 0 : 1);
    const pageCount = Math.max(1, Math.ceil(gridItems.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageItems = gridItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const goToPage = (n: number) => { setPage(n); document.getElementById('news-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

    return (
        <div className="min-h-screen bg-white">
            
            {/* ── Header and filters ── */}
            <section className="bg-emerald-50/60 pb-8 pt-28 lg:pb-10 lg:pt-36">
                <div className="compact-container">
                    <h1 className={cn(
                        'mb-4 font-bold leading-tight text-slate-900',
                        isAmharic ? 'Amharic-font text-3xl md:text-4xl lg:text-5xl' : 'text-4xl md:text-5xl tracking-tight'
                    )}>
                        {isReady ? (pickLang(isAmharic, content.header.titleAm, content.header.title) || content.header.title) : t('pages.news.title')}
                    </h1>
                    <p className={cn('mb-6 min-h-[3.75rem] max-w-2xl text-lg leading-relaxed text-slate-700', isAmharic && 'Amharic-font')}>
                        {isReady ? pickLang(isAmharic, content.header.subtitleAm, content.header.subtitle) : '\u00a0'}
                    </p>
                    <div className="grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-[2fr_1fr]">
                        <TextField
                            label={t('pages.news.query')}
                            type="search"
                            value={searchQuery}
                            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                            placeholder={t('pages.news.query')}
                        />
                        {years.length > 1 && (
                            <SelectField label={t('newsFilters.year')} value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }}>
                                <option value="ALL">{t('serviceDetail.all')}</option>
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </SelectField>
                        )}
                    </div>
                    {categories.length > 1 && (
                        <div role="group" aria-label={t('newsFilters.category')} className="mt-4 flex flex-wrap gap-2">
                            {['ALL', ...categories].map(c => (
                                <button
                                    key={c}
                                    type="button"
                                    aria-pressed={category === c}
                                    onClick={() => { setCategory(c); setPage(1); }}
                                    className={cn(
                                        'min-h-11 rounded-xl border px-5 text-sm font-semibold transition-colors',
                                        category === c ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300',
                                        isAmharic && 'Amharic-font'
                                    )}
                                >
                                    {c === 'ALL' ? t('serviceDetail.all') : c}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <div className="compact-container py-24 relative z-10">
                {/* ── Featured Story ── */}
                {!filtersActive && (
                    isReady ? (
                        featuredNews && (
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 1 }}
                                className="mb-24"
                            >
                                <Link to={`/news/${featuredNews.id}`} className="block group">
                                    <div className="sci-card p-0 rounded-[3.5rem] overflow-hidden flex flex-col lg:flex-row min-h-[550px] border-emerald-100 bg-white shadow-xl hover:shadow-2xl transition-all duration-700">
                                        <div className="lg:w-3/5 relative h-[400px] lg:h-auto overflow-hidden bg-slate-900">
                                            <img loading="lazy" decoding="async"
                                                src={featuredNews.image}
                                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105 opacity-70 group-hover:opacity-90"
                                                alt={featuredNews.title}
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/40 via-transparent to-transparent opacity-60" />
                                            
                                            <div className="absolute top-10 left-10 flex items-center gap-3">
                                                <div className="badge-green bg-white/10 backdrop-blur-md border-white/20 text-white">
                                                    <Binary className="h-3 w-3" />
                                                    <span className={cn('font-mono text-xs', isAmharic && 'Amharic-font text-xs')}>
                                                        {isAmharic ? 'ዋና ዜና' : 'FEATURED NEWS'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="lg:w-2/5 p-12 lg:p-16 flex flex-col justify-center relative">
                                            <div className="flex items-center gap-4 mb-8">
                                                <span className={cn(
                                                    "px-4 py-1.5 bg-emerald-700 text-white font-mono text-xs rounded-xl font-bold shadow-md",
                                                    isAmharic && "Amharic-font"
                                                )}>
                                                    {featuredNews.category}
                                                </span>
                                                <div className="h-px w-8 bg-slate-100" />
                                                <div className="flex items-center gap-2 text-slate-500">
                                                    <Calendar className="h-4 w-4" />
                                                    <span className="font-mono text-xs font-bold">{featuredNews.date}</span>
                                                </div>
                                            </div>

                                            <h2 className={cn(
                                                "font-bold text-slate-900 mb-8 group-hover:text-emerald-700 transition-colors",
                                                isAmharic ? "Amharic-font text-3xl md:text-4xl leading-tight" : "text-4xl md:text-5xl lg:text-6xl leading-[0.9] tracking-tight"
                                            )}>
                                                {isAmharic && featuredNews.titleAm ? featuredNews.titleAm : featuredNews.title}
                                            </h2>
                                            
                                            <p className={cn(
                                                "text-lg text-slate-500 font-medium mb-12 border-l-4 border-emerald-600 pl-8",
                                                isAmharic && "Amharic-font"
                                            )}>
                                                {isAmharic && featuredNews.excerptAm ? featuredNews.excerptAm : featuredNews.excerpt}
                                            </p>

                                            <div className={cn(
                                                "inline-flex items-center gap-3 text-emerald-700 group-hover:text-amber-700 font-bold text-xs transition-all group-hover:translate-x-4",
                                                isAmharic && "Amharic-font"
                                            )}>
                                                <span>{t('pages.news.access_intel')}</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        )
                    ) : (
                        <Skeleton className="mb-24 h-[420px] rounded-3xl" />
                    )
                )}

                {/* ── News Grid ── */}
                <div id="news-grid" className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 lg:grid-cols-3 gap-10 scroll-mt-28">
                    {isReady ? (
                        pageItems.map((item, i) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1, duration: 0.6 }}
                                className="group"
                            >
                                <Link to={`/news/${item.id}`} className="block h-full">
                                    <div className="sci-card p-0 overflow-hidden flex flex-col h-full bg-white border-emerald-50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3">
                                        <div className="h-64 relative overflow-hidden bg-slate-100">
                                            <img loading="lazy" decoding="async"
                                                src={item.image}
                                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                                                alt={item.title}
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/30 via-transparent to-transparent opacity-40" />
                                            
                                            <div className="absolute top-6 left-6">
                                                <span className={cn(
                                                    "inline-block px-3 py-1.5 bg-white/90 backdrop-blur-md text-emerald-800 font-mono text-xs rounded-xl font-bold shadow-lg border border-white/20",
                                                    isAmharic && "Amharic-font"
                                                )}>
                                                    {item.category}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-10 flex-grow flex flex-col">
                                            <div className="mb-6 flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-slate-500">
                                                    <Calendar className="h-4 w-4" />
                                                    <span className="font-mono text-xs font-bold">{item.date}</span>
                                                </div>
                                                <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>

                                            <h3 className={cn(
                                                "font-bold text-slate-900 mb-6 leading-tight group-hover:text-emerald-700 transition-colors line-clamp-2 h-14",
                                                isAmharic ? "Amharic-font text-2xl" : "text-2xl tracking-tight"
                                            )}>
                                                {isAmharic && item.titleAm ? item.titleAm : item.title}
                                            </h3>
                                            
                                            <p className={cn(
                                                "text-base text-slate-500 font-medium leading-relaxed mb-10 line-clamp-3",
                                                isAmharic && "Amharic-font text-base"
                                            )}>
                                                {isAmharic && item.excerptAm ? item.excerptAm : item.excerpt}
                                            </p>

                                            <div className="mt-auto pt-8 border-t border-slate-50 flex items-center justify-between">
                                                <span className="font-mono text-xs text-slate-500 font-bold">Article Ref_{item.id.toUpperCase()}</span>
                                                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm group-hover:rotate-12">
                                                    <ArrowRight className="h-4 w-4" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))
                    ) : (
                        <LoadingRegion label={t('ui.loading')} className="contents">
                            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-[420px] rounded-3xl" />)}
                        </LoadingRegion>
                    )}
                </div>

                {isReady && filteredNews.length === 0 && (
                    <EmptyState
                        title={t('ui.noResultsTitle')}
                        description={t('ui.noResultsText')}
                        action={filtersActive ? <Button variant="secondary" onClick={() => { setSearchQuery(''); setCategory('ALL'); setYear('ALL'); setPage(1); }}>{t('ui.clearFilters')}</Button> : undefined}
                    />
                )}

                <Pagination
                    className="mt-16"
                    page={currentPage}
                    pageCount={pageCount}
                    onChange={goToPage}
                    labels={{ nav: t('ui.pagination'), previous: t('ui.previous'), next: t('ui.next'), page: n => t('ui.page', { n }) }}
                />
            </div>
        </div>
    );
};

export default News;
