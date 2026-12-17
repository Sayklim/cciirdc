import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Search, Database, ArrowDownToLine } from 'lucide-react';
import { resourceService, type ResourceContent } from '../services/resourceService';
import { useTranslation } from 'react-i18next';
import { Link } from '../components/common/LocalizedLink';
import EmptyState from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Downloads = () => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [content, setContent] = useState<ResourceContent | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchContent = async () => {
            const data = await resourceService.getResourceContent();
            setContent(data);
        };
        fetchContent();
        window.scrollTo(0, 0);
    }, []);

    const isReady = !!content;

    const filteredResources = content?.items.filter(res =>
        res.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (res.titleAm && res.titleAm.includes(searchTerm))
    ) || [];

    return (
        <div className="min-h-screen bg-white">
            
            {/* ── Header / Search Area ── */}
            <section className="relative pt-24 pb-28 lg:pt-32 lg:pb-36 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/50 to-white" />
                <div className="absolute inset-0 dot-grid opacity-50 z-0 pointer-events-none" />
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/5 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
                
                <div className="compact-container relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <div className="badge-green mb-8">
                                <span className={cn('font-mono text-xs', isAmharic && 'Amharic-font text-xs')}>
                                    {isAmharic ? 'የመረጃ ማከማቻ' : 'Resources & Documents'}
                                </span>
                            </div>

                            <h1 className={cn(
                                "font-bold text-slate-900 leading-tight mb-10",
                                isAmharic ? "Amharic-font text-4xl md:text-6xl lg:text-7xl leading-[1.2]" : "text-5xl md:text-7xl lg:text-8xl tracking-tight"
                            )}>
                                {isReady ? (pickLang(isAmharic, content.header.titleAm, content.header.title)) : "Technical Assets"}
                            </h1>
                            <p className={cn(
                                "text-xl md:text-2xl text-slate-600 font-medium leading-relaxed max-w-xl border-l-4 border-emerald-600 pl-10",
                                isAmharic && "Amharic-font"
                            )}>
                                {isReady ? (pickLang(isAmharic, content.header.subtitleAm, content.header.subtitle)) : "Access industrial standards and research documentation."}
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative"
                        >
                            <div className="sci-card p-10 lg:p-12 bg-white border-emerald-100 shadow-xl">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 border border-emerald-100">
                                        <Search className="h-5 w-5" />
                                    </div>
                                    <span className={cn("font-mono text-xs text-slate-500 font-bold", isAmharic && "Amharic-font")}>
                                        {isAmharic ? 'መረጃ ፈልግ' : 'Search Database'}
                                    </span>
                                </div>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder={isAmharic ? 'እዚህ ይፈልጉ...' : 'Search institutional records...'}
                                        className={cn(
                                            "w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-5 text-slate-900 font-bold text-sm focus:ring-4 focus:ring-emerald-50 focus:border-emerald-600 outline-none transition-all shadow-sm",
                                            isAmharic && "Amharic-font"
                                        )}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ── Main Content Table ── */}
            <section className="py-24 relative z-10 bg-slate-50/50">
                <div className="compact-container">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="sci-card p-0 rounded-[3rem] overflow-hidden border-emerald-100 shadow-2xl bg-white"
                    >
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-emerald-100 bg-emerald-950">
                                        <th className={cn("px-10 py-8 text-xs font-bold text-emerald-400 font-mono", isAmharic && "Amharic-font")}>{t('pages.downloads.table_identity')}</th>
                                        <th className={cn("px-10 py-8 text-xs font-bold text-emerald-400 font-mono", isAmharic && "Amharic-font")}>{t('pages.downloads.table_classification')}</th>
                                        <th className={cn("px-10 py-8 text-xs font-bold text-emerald-400 font-mono", isAmharic && "Amharic-font")}>{t('pages.downloads.table_capacity')}</th>
                                        <th className={cn("px-10 py-8 text-xs font-bold text-emerald-400 font-mono text-right", isAmharic && "Amharic-font")}>{isAmharic ? 'አውርድ' : 'DOWNLOAD'}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {isReady ? filteredResources.map((resource, i) => (
                                        <motion.tr
                                            key={resource.id}
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            transition={{ delay: i * 0.05 }}
                                            className="hover:bg-emerald-50/30 transition-all group"
                                        >
                                            <td className="px-10 py-8">
                                                <div className="flex items-center gap-6">
                                                    <div className="h-14 w-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm border border-emerald-100">
                                                        <FileText className="h-6 w-6" />
                                                    </div>
                                                    <div>
                                                        <div className={cn("font-bold text-slate-900 group-hover:text-emerald-700 transition-colors tracking-tight text-lg mb-1", isAmharic && "Amharic-font")}>
                                                            {isAmharic && resource.titleAm ? resource.titleAm : resource.title}
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            <span className="font-mono text-xs text-slate-500 font-bold">{isAmharic ? 'የወጣበት ቀን' : 'Date'}: {resource.date}</span>
                                                            <div className="h-1 w-1 bg-amber-500 rounded-full" />
                                                            <span className="font-mono text-xs text-emerald-700 font-bold">{isAmharic ? 'ደረጃ ሀ' : 'Tier 1 Access'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <span className={cn(
                                                    "inline-block px-3 py-1 bg-emerald-50 text-emerald-700 font-mono text-xs font-bold rounded-lg border border-emerald-100",
                                                    isAmharic && "Amharic-font"
                                                )}>
                                                    {resource.type}
                                                </span>
                                            </td>
                                            <td className="px-10 py-8">
                                                <div className="flex items-center text-slate-500 font-mono text-xs font-bold">
                                                    <Database className="h-4 w-4 mr-2 text-amber-500" />
                                                    {resource.size.toUpperCase()}
                                                </div>
                                            </td>
                                            <td className="px-10 py-8 text-right">
                                                <motion.a
                                                    href={resource.url}
                                                    download
                                                    whileHover={{ scale: 1.1, rotate: 12 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white hover:bg-emerald-800 transition-all shadow-lg"
                                                >
                                                    <ArrowDownToLine className="h-5 w-5" />
                                                </motion.a>
                                            </td>
                                        </motion.tr>
                                    )) : (
                                        Array(5).fill(0).map((_, i) => (
                                            <tr key={i} aria-hidden="true">
                                                <td className="px-10 py-8"><div className="flex items-center gap-6"><Skeleton className="h-14 w-14 rounded-2xl" /><div className="space-y-2"><Skeleton className="h-5 w-48 rounded" /><Skeleton className="h-3 w-32 rounded" /></div></div></td>
                                                <td className="px-10 py-8"><Skeleton className="h-6 w-20 rounded" /></td>
                                                <td className="px-10 py-8"><Skeleton className="h-4 w-16 rounded" /></td>
                                                <td className="px-10 py-8 text-right"><Skeleton className="h-12 w-12 rounded-2xl ml-auto" /></td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                            {isReady && filteredResources.length === 0 && (
                                <EmptyState icon={<FileText className="h-7 w-7" />} title={t('ui.noResultsTitle')} description={t('ui.noResultsText')} />
                            )}
                        </div>

                        <div className="p-10 bg-slate-50/50 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-8">
                            <div className={cn("font-mono text-xs text-slate-500 font-bold", isAmharic && "Amharic-font")}>
                                {isAmharic ? `${filteredResources.length} መረጃዎች ተገኝተዋል` : `STATUS: ${filteredResources.length} RECORDS FOUND`}
                            </div>
                            <div className="flex gap-6">
                                <motion.button 
                                    whileHover={{ y: -2 }}
                                    className={cn(
                                        "btn-primary px-10 py-4 text-xs",
                                        isAmharic && "Amharic-font"
                                    )}
                                >
                                    {t('pages.downloads.extended_search')}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                    
                    <div className="mt-16 flex flex-col items-center">
                        <div className="h-px w-20 bg-slate-100 mb-8" />
                        <div className="flex items-center gap-3 text-slate-500 font-mono text-xs font-bold">
                            Institutional Resource Repository
                        </div>
                        <Link to="/open-data" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-emerald-800 underline">{t('openData.title')} (CSV, JSON)</Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Downloads;
