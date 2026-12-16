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
    const [paused, setPaused] = useState(false); // WCAG 2.2.2: moving content must be pausable
    const isAmharic = i18n.language === 'am';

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
        <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">

            {/* ── Animated gradient background ── */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0" style={{
                    background: 'linear-gradient(135deg, #0A2A1E 0%, #0F2D24 40%, #0F172A 80%, #0D1B2A 100%)'
                }} />
                <div className="absolute inset-0 dot-grid opacity-40" />

                {/* Glowing orbs */}
                <motion.div
                    animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.4, 0.25] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute top-[-15%] left-[-10%] w-[700px] h-[700px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(6,95,70,0.35) 0%, transparent 70%)' }}
                />
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                    className="absolute bottom-[-20%] right-[-5%] w-[600px] h-[600px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(8,145,178,0.25) 0%, transparent 70%)' }}
                />
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
                    className="absolute top-1/2 right-[20%] w-[400px] h-[400px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.15) 0%, transparent 70%)' }}
                />
            </div>

            {/* ── Slide background image ── */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.8 }}
                    className="absolute inset-0 z-0"
                >
                    <motion.img
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 9, ease: 'linear' }}
                        src={slides[currentSlide].image}
                        alt=""
                        className="w-full h-full object-cover opacity-[0.12] mix-blend-luminosity"
                    />
                </motion.div>
            </AnimatePresence>

            {/* ── Main content ── */}
            <div className="compact-container relative z-10 py-16 lg:py-24">
                <div className="max-w-5xl mx-auto text-center">

                    {/* Ministry badge */}
                    <motion.div
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full mb-10 border border-emerald-600/30 bg-emerald-900/30"
                        style={{ backdropFilter: 'blur(8px)' }}
                    >
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className={cn(
                            'text-emerald-300 text-xs font-semibold',
                            isAmharic ? 'Amharic-font text-[13px]' : 'uppercase tracking-widest font-mono'
                        )}>
                            {isAmharic ? 'የኢንዱስትሪ ሚኒስቴር' : 'Ministry of Industry — Ethiopia'}
                        </span>
                    </motion.div>

                    {/* Main heading */}
                    <div className="mb-8">
                        <AnimatePresence mode="wait">
                            <motion.h1
                                key={`h-${currentSlide}`}
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                                className={cn(
                                    'font-black text-white leading-tight',
                                    isAmharic
                                        ? 'Amharic-font text-4xl md:text-5xl lg:text-6xl'
                                        : 'text-5xl md:text-6xl lg:text-[80px] tracking-tight'
                                )}
                            >
                                {pickLang(isAmharic, slides[currentSlide].titleAm, slides[currentSlide].title)}
                            </motion.h1>
                        </AnimatePresence>
                    </div>

                    {/* Subtitle */}
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={`sub-${currentSlide}`}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.15, duration: 0.6 }}
                            className={cn(
                                'text-slate-300 max-w-3xl mx-auto mb-12 leading-relaxed',
                                isAmharic
                                    ? 'Amharic-font text-xl md:text-2xl'
                                    : 'text-lg md:text-xl lg:text-2xl'
                            )}
                        >
                            {pickLang(isAmharic, slides[currentSlide].subtitleAm, slides[currentSlide].subtitle)}
                        </motion.p>
                    </AnimatePresence>

                    {/* CTA buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="flex flex-wrap gap-4 justify-center mb-16"
                    >
                        <Link to="/services">
                            <motion.button
                                whileHover={{ scale: 1.04, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                className="btn-primary text-[13px] font-semibold"
                            >
                                {t('hero.cta')}
                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </motion.button>
                        </Link>
                        <Link to="/about">
                            <motion.button
                                whileHover={{ scale: 1.04, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold text-[13px] border border-white/20 text-white/80 hover:bg-white/10 hover:border-white/30 hover:text-white transition-all duration-300"
                            >
                                {t('hero.learn_more')}
                            </motion.button>
                        </Link>
                    </motion.div>

                    {/* Pillar chips */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className="flex flex-wrap justify-center gap-3"
                    >
                        {heroPillars.map((p, i: number) => {
                            const Icon = iconMap[p.iconType] || iconMap.FlaskConical;
                            return (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 + i * 0.08 }}
                                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-white/10 bg-white/10 text-white/80 text-[12px] font-semibold"
                                    style={{ backdropFilter: 'blur(12px)' }}
                                >
                                    <Icon className="h-4 w-4 text-emerald-400 shrink-0" />
                                    <span className={cn(isAmharic && 'Amharic-font text-[14px]')}>
                                        {isAmharic ? p.am : p.en}
                                    </span>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>
            </div>

            {/* ── Slide indicators ── */}
            <div className="absolute bottom-10 left-0 right-0 z-10">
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

            {/* ── Scroll cue ── */}
            <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute bottom-10 right-8 lg:right-16 z-10 hidden md:flex flex-col items-center gap-1"
            >
                <div className="h-10 w-px bg-gradient-to-b from-white/30 to-transparent" />
                <span className="text-white/30 text-xs font-mono uppercase tracking-widest rotate-90 origin-center mt-2">
                    Scroll
                </span>
            </motion.div>
        </section>
    );
};

export default HeroCarousel;
