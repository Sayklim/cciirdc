import { pickLang } from '../../lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { HomeContent } from '../../services/homeService';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '../common/LocalizedLink';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, FlaskConical, Microscope, BookOpen, TrendingUp, Play, Pause } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { HeroSkeleton } from '../common/Skeleton';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}


const HeroCarousel = ({ content }: { content: HomeContent | null }) => {
    const { t, i18n } = useTranslation();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [paused, setPaused] = useState(true); // No autoplay by default (WCAG 2.2.2); the visitor can press play
    const isAmharic = i18n.language === 'am';
    // The slide picture is a faint background: load it after the page has painted so it never competes with the headline
    const [bgReady, setBgReady] = useState(false);
    useEffect(() => {
        const show = () => setBgReady(true);
        if (document.readyState === 'complete') { const id = window.setTimeout(show, 300); return () => window.clearTimeout(id); }
        window.addEventListener('load', show, { once: true });
        return () => window.removeEventListener('load', show);
    }, []);

    useEffect(() => {
        if (!content?.heroSlides?.length || paused) return;
        const timer = setInterval(() => {
            setCurrentSlide(prev => (prev + 1) % content.heroSlides.length);
        }, 7000);
        return () => clearInterval(timer);
    }, [content, paused]);

    if (!content?.heroSlides?.length) return <HeroSkeleton />;

    const slides = content.heroSlides;
    const heroPillars = content.heroPillars || [
        { en: 'Chemical Research',       am: 'የኬሚካል ምርምር',       iconType: 'FlaskConical' },
        { en: 'Construction Inputs',     am: 'የኮንስትራክሽን ግብዓቶች',   iconType: 'Microscope'   },
        { en: 'Material Science',        am: 'የማቴሪያል ሳይንስ',        iconType: 'BookOpen'     },
        { en: 'Quality Standards',       am: 'የጥራት ደረጃዎች',       iconType: 'TrendingUp'   },
    ];

    const iconMap: Record<string, LucideIcon> = {
        FlaskConical, Microscope, BookOpen, TrendingUp, ArrowRight
    };

    return (
        <section className="relative flex flex-col justify-center overflow-hidden bg-emerald-950 lg:min-h-[640px]">

            {/* ── Slide background image (static; changes only when the visitor picks a slide) ── */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="absolute inset-0 z-0"
                >
                    {bgReady && (
                        <img
                            src={slides[currentSlide].image}
                            alt=""
                            decoding="async"
                            fetchPriority="low"
                            className="h-full w-full object-cover opacity-[0.15] mix-blend-luminosity"
                        />
                    )}
                </motion.div>
            </AnimatePresence>

            {/* ── Main content ── */}
            <div className="compact-container relative z-10 pb-28 pt-12 lg:pb-32 lg:pt-16">
                <div className="mx-auto max-w-4xl text-center">

                    <p className={cn('mb-6 text-sm font-semibold text-emerald-300', isAmharic && 'Amharic-font')}>
                        {isAmharic ? 'የኢንዱስትሪ ሚኒስቴር' : 'Ministry of Industry — Ethiopia'}
                    </p>

                    <h1
                        key={`h-${currentSlide}`}
                        className={cn(
                            'mb-6 font-bold leading-tight text-white',
                            isAmharic
                                ? 'Amharic-font text-3xl md:text-4xl lg:text-5xl'
                                : 'text-4xl md:text-5xl lg:text-6xl tracking-tight'
                        )}
                    >
                        {pickLang(isAmharic, slides[currentSlide].titleAm, slides[currentSlide].title)}
                    </h1>

                    <p
                        key={`sub-${currentSlide}`}
                        className={cn(
                            'mx-auto mb-10 max-w-2xl leading-relaxed text-slate-200',
                            isAmharic ? 'Amharic-font text-lg md:text-xl' : 'text-lg md:text-xl'
                        )}
                    >
                        {pickLang(isAmharic, slides[currentSlide].subtitleAm, slides[currentSlide].subtitle)}
                    </p>

                    {/* Two buttons: services and contact */}
                    <div className="mb-10 flex flex-wrap justify-center gap-3">
                        <Link
                            to="/services"
                            className={cn(
                                'inline-flex min-h-12 items-center gap-2 rounded-xl bg-amber-500 px-7 text-base font-semibold text-emerald-950 transition-colors hover:bg-amber-400',
                                isAmharic && 'Amharic-font'
                            )}
                        >
                            {t('hero.cta')}
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <Link
                            to="/contact"
                            className={cn(
                                'inline-flex min-h-12 items-center rounded-xl border border-white/40 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10',
                                isAmharic && 'Amharic-font'
                            )}
                        >
                            {t('nav.contact')}
                        </Link>
                    </div>

                    {/* Pillars */}
                    <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-3">
                        {heroPillars.map((p, i: number) => {
                            const Icon = iconMap[p.iconType] || iconMap.FlaskConical;
                            return (
                                <li
                                    key={i}
                                    className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-sm font-semibold text-white sm:gap-2.5 sm:px-4"
                                >
                                    <Icon className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                                    <span className={cn(isAmharic && 'Amharic-font')}>
                                        {isAmharic ? p.am : p.en}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>

            {/* ── Slide indicators ── */}
            <div className="absolute bottom-6 left-0 right-0 z-10">
                <div className="flex items-center justify-center gap-1">
                    {slides.map((_, i: number) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => setCurrentSlide(i)}
                            aria-label={`${t('a11y.goToSlide')} ${i + 1}`}
                            aria-current={currentSlide === i ? 'true' : undefined}
                            className="group flex h-6 items-center px-1"
                        >
                            <span className={cn(
                                'block h-1.5 rounded-full transition-all duration-500',
                                currentSlide === i
                                    ? 'w-10 bg-emerald-400'
                                    : 'w-4 bg-slate-500 group-hover:bg-slate-300'
                            )} />
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => setPaused((p) => !p)}
                        aria-label={paused ? t('a11y.play') : t('a11y.pause')}
                        aria-pressed={paused}
                        className="ml-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-400 text-white hover:bg-white/10"
                    >
                        {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
                    </button>
                </div>
            </div>

        </section>
    );
};

export default HeroCarousel;
