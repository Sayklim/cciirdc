import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from '../common/LocalizedLink';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { type NewsItem } from '../../data/newsData';
import { CardSkeleton } from '../common/Skeleton';
import { useTranslation } from 'react-i18next';
import { newsService } from '../../services/newsService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface IntelligenceFeedProps {
    newsItems?: NewsItem[];
    title?: string;
    titleAm?: string;
}

const IntelligenceFeed = ({ newsItems: initialItems, title, titleAm }: IntelligenceFeedProps) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [fetched, setFetched]  = useState<NewsItem[] | null>(null);
    const items: NewsItem[]     = initialItems ?? fetched ?? [];
    const isLoading             = !initialItems && fetched === null;
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered]   = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);

    useEffect(() => {
        if (initialItems) return;
        let active = true;
        newsService.getRecentNews(15).then(r => { if (active) setFetched(r); });
        return () => { active = false; };
    }, [initialItems]);

    const clonesCount = 4;
    const displayItems = items.length > 0 ? [...items, ...items.slice(0, clonesCount)] : [];

    const itemCount = items.length;

    // Advance one card; after the cloned tail is reached, wait for the slide animation and jump back to 0.
    const advanceFrom = (index: number) => {
        const nextIndex = index + 1;
        setCurrentIndex(nextIndex);
        if (nextIndex >= itemCount) {
            setIsTransitioning(true);
            setTimeout(() => { setIsTransitioning(false); setCurrentIndex(0); }, 600);
        }
    };
    const handleNext = () => { if (!isTransitioning) advanceFrom(currentIndex); };

    useEffect(() => {
        if (isLoading || itemCount === 0 || isHovered || isTransitioning) return;
        const interval = setInterval(() => advanceFrom(currentIndex), 5000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- advanceFrom only closes over setters and itemCount
    }, [isLoading, itemCount, isHovered, isTransitioning, currentIndex]);

    const handlePrev = () => {
        if (isTransitioning) return;
        if (currentIndex === 0) {
            setCurrentIndex(items.length);
            setTimeout(() => setCurrentIndex(items.length - 1), 50);
        } else {
            setCurrentIndex(prev => prev - 1);
        }
    };

    if (isLoading) {
        return (
            <section className="py-20 bg-slate-50">
                <div className="compact-container grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
                </div>
            </section>
        );
    }

    return (
        <section className="py-28 relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #F0FDF9 0%, #ffffff 100%)' }}>
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full opacity-30 pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(6,95,70,0.08) 0%, transparent 70%)' }} />

            <div className="relative z-10 w-full">
                {/* Header */}
                <div className="compact-container mb-12">
                    <div className="flex items-end justify-between">
                        <div>
                            <div className="badge-green mb-4">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                <span className="font-mono uppercase tracking-widest text-xs">
                                    {isAmharic ? 'ወቅታዊ' : 'Latest'}
                                </span>
                            </div>
                            <h2 className={cn(
                                'font-black text-slate-900 leading-tight',
                                isAmharic
                                    ? 'Amharic-font text-4xl md:text-5xl'
                                    : 'text-4xl md:text-5xl tracking-tight'
                            )}>
                                {isAmharic ? (titleAm || 'ወቅታዊ መረጃዎች') : (title || 'Latest Updates')}
                            </h2>
                        </div>

                        <div className="hidden md:flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    aria-label={isAmharic ? 'ቀዳሚ ዜና' : 'Previous news'}
                                    onClick={handlePrev}
                                    className="h-11 w-11 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:border-emerald-500 hover:text-emerald-700 transition-all shadow-sm"
                                >
                                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    aria-label={isAmharic ? 'ቀጣይ ዜና' : 'Next news'}
                                    onClick={handleNext}
                                    className="h-11 w-11 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:border-emerald-500 hover:text-emerald-700 transition-all shadow-sm"
                                >
                                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                </button>
                            </div>
                            <Link
                                to="/news"
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-[12px] font-semibold hover:bg-emerald-800 transition-colors uppercase tracking-wider"
                            >
                                {isAmharic ? 'ሁሉንም ይመልከቱ' : 'View All'}
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Carousel */}
                <div
                    className="relative w-full overflow-hidden"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <motion.div
                        className="flex gap-10 px-[8%]"
                        animate={{ x: `-${currentIndex * (400 + 40)}px` }}
                        transition={
                            isTransitioning && currentIndex === 0
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 80, damping: 20 }
                        }
                    >
                        {displayItems.map((item, i) => (
                            <Link
                                to={`/news/${item.id}`}
                                key={`${item.id}-${i}`}
                                className="flex-shrink-0 w-[400px] group"
                            >
                                <div className="sci-card h-[220px] flex overflow-hidden">
                                    {/* Thumbnail */}
                                    <div className="w-36 h-full relative shrink-0 overflow-hidden bg-slate-100">
                                        <img loading="lazy" decoding="async"
                                            src={item.image}
                                            alt={item.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10" />
                                    </div>

                                    {/* Content */}
                                    <div className="flex flex-col justify-between p-6 flex-1">
                                        <div>
                                            <div className="flex items-center justify-between mb-3">
                                                <span className={cn(
                                                    'text-xs font-bold text-emerald-700 uppercase tracking-widest',
                                                    isAmharic && 'Amharic-font'
                                                )}>
                                                    {item.category}
                                                </span>
                                                <span className="text-xs text-slate-500 font-mono font-medium">{item.date}</span>
                                            </div>
                                            <h3 className={cn(
                                                'text-[15px] font-bold text-slate-900 leading-snug line-clamp-3 group-hover:text-emerald-700 transition-colors',
                                                isAmharic && 'Amharic-font text-[17px]'
                                            )}>
                                                {isAmharic && item.titleAm ? item.titleAm : item.title}
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-emerald-700 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                                            <span className="text-xs font-semibold">{isAmharic ? 'ተጨማሪ' : 'Read more'}</span>
                                            <ArrowUpRight className="h-3.5 w-3.5" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </motion.div>

                    {/* Edge fades */}
                    <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#F0FDF9] to-transparent z-10 pointer-events-none" />
                    <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
                </div>

                {/* Indicators */}
                <div className="mt-10 compact-container flex justify-center gap-2">
                    {items.map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            aria-label={isAmharic ? `ወደ ዜና ${i + 1} ሂድ` : `Go to news item ${i + 1}`}
                            aria-current={currentIndex % items.length === i ? 'true' : undefined}
                            onClick={() => { if (!isTransitioning) setCurrentIndex(i); }}
                            className="group flex h-6 items-center px-0.5"
                        >
                            <span className={cn(
                                'block h-1.5 rounded-full transition-all duration-500',
                                currentIndex % items.length === i
                                    ? 'w-10 bg-gradient-to-r from-emerald-500 to-teal-500'
                                    : 'w-3 bg-slate-300 group-hover:bg-slate-400'
                            )} />
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default IntelligenceFeed;
