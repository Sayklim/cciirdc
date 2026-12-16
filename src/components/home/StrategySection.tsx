import { pickLang } from '../../lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { HomeContent } from '../../services/homeService';
import { Link } from '../common/LocalizedLink';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowRight, FlaskConical, Cpu, Leaf } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SectionHeaderSkeleton, CardSkeleton, ImageSkeleton } from '../common/Skeleton';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const StrategySection = ({ content }: { content: HomeContent['strategy'] | undefined }) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    if (!content) {
        return (
            <section className="py-28 bg-white">
                <div className="compact-container">
                    <SectionHeaderSkeleton />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <CardSkeleton /><CardSkeleton />
                        </div>
                        <ImageSkeleton className="h-[480px]" />
                    </div>
                </div>
            </section>
        );
    }

    const iconMap: Record<string, LucideIcon> = {
        FlaskConical, Cpu, Leaf, ArrowRight
    };

    const featureCards = [
        {
            icon: iconMap[content.aiIconType ?? ''] || FlaskConical,
            labelKey:   { en: content.aiModuleLabel,    am: content.aiModuleLabelAm },
            titleKey:   { en: content.aiTitle,          am: content.aiTitleAm },
            descKey:    { en: content.aiDesc,           am: content.aiDescAm },
            gradient:   'from-emerald-50 to-teal-50',
            iconBg:     'bg-emerald-100',
            iconColor:  'text-emerald-700',
            hoverBorder:'hover:border-emerald-200',
        },
        {
            icon: iconMap[content.dataIconType ?? ''] || Cpu,
            labelKey:   { en: content.dataFabricLabel,  am: content.dataFabricLabelAm },
            titleKey:   { en: content.dataTitle,         am: content.dataTitleAm },
            descKey:    { en: content.dataDesc,          am: content.dataDescAm },
            gradient:   'from-amber-50 to-orange-50',
            iconBg:     'bg-amber-100',
            iconColor:  'text-amber-700',
            hoverBorder:'hover:border-amber-200',
        },
    ];

    return (
        <section className="py-28 bg-white relative overflow-hidden">
            {/* Subtle dot grid */}
            <div className="absolute inset-0 dot-grid opacity-60 pointer-events-none" />
            {/* Top-left green glow */}
            <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-emerald-50 blur-[120px] opacity-80 pointer-events-none" />

            <div className="compact-container relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24 items-center">

                    {/* ── Left: Text + Cards ── */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75 }}
                    >
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="badge-green mb-8"
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className={cn('font-mono uppercase tracking-widest text-xs', isAmharic && 'Amharic-font text-xs')}>
                                {pickLang(isAmharic, content.missionDirectiveAm, content.missionDirective)}
                            </span>
                        </motion.div>

                        <h2 className={cn(
                            'font-black text-slate-900 mb-6 leading-tight',
                            isAmharic
                                ? 'Amharic-font text-4xl md:text-5xl leading-[1.2]'
                                : 'text-4xl md:text-5xl lg:text-6xl tracking-tight'
                        )}>
                            {pickLang(isAmharic, content.titleAm, content.title)}
                        </h2>

                        <p className={cn(
                            'text-slate-600 text-lg leading-relaxed mb-10 border-l-4 border-emerald-500 pl-6',
                            isAmharic && 'Amharic-font text-[1.1rem] leading-[1.6]'
                        )}>
                            {pickLang(isAmharic, content.descAm, content.desc)}
                        </p>

                        {/* Feature cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
                            {featureCards.map((card, idx) => {
                                const Icon = card.icon;
                                return (
                                    <motion.div
                                        key={idx}
                                        whileHover={{ y: -4 }}
                                        className={cn(
                                            'group p-6 rounded-2xl border border-slate-100 bg-gradient-to-br transition-all duration-300 cursor-default',
                                            card.gradient,
                                            card.hoverBorder
                                        )}
                                    >
                                        <div className={cn(
                                            'h-10 w-10 rounded-xl flex items-center justify-center mb-4',
                                            card.iconBg
                                        )}>
                                            <Icon className={cn('h-5 w-5', card.iconColor)} />
                                        </div>
                                        <span className={cn(
                                            'block text-xs font-mono uppercase tracking-widest text-slate-500 mb-2',
                                            isAmharic && 'Amharic-font'
                                        )}>
                                            {isAmharic ? card.labelKey.am : card.labelKey.en}
                                        </span>
                                        <h3 className={cn(
                                            'font-bold text-slate-900 text-[15px] mb-2',
                                            isAmharic && 'Amharic-font text-[16px]'
                                        )}>
                                            {isAmharic ? card.titleKey.am : card.titleKey.en}
                                        </h3>
                                        <p className={cn(
                                            'text-slate-600 text-[13px] leading-relaxed',
                                            isAmharic && 'Amharic-font text-[14px] leading-[1.5]'
                                        )}>
                                            {isAmharic ? card.descKey.am : card.descKey.en}
                                        </p>
                                    </motion.div>
                                );
                            })}
                        </div>

                        <Link to="/about">
                            <motion.button
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                className="btn-primary text-[13px] font-semibold"
                            >
                                <span className={cn(isAmharic && 'Amharic-font')}>
                                    {pickLang(isAmharic, content.exploreRoadmapTextAm, content.exploreRoadmapText)}
                                </span>
                                <ArrowRight className="h-4 w-4" />
                            </motion.button>
                        </Link>
                    </motion.div>

                    {/* ── Right: Image ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75 }}
                        className="relative"
                    >
                        <div className="relative rounded-[2.5rem] overflow-hidden shadow-[0_24px_80px_rgba(6,95,70,0.15)] border border-emerald-100">
                            <img decoding="async"
                                src={content.imageUrl}
                                alt="Strategy"
                                className="w-full object-cover"
                                loading="lazy"
                            />
                            {/* Image overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/60 via-transparent to-transparent" />

                            {/* Progress bar */}
                            <div className="absolute bottom-0 inset-x-0 p-8">
                                <div className="flex items-center justify-between mb-3">
                                    <span className={cn(
                                        'text-white/80 text-[12px] font-semibold',
                                        isAmharic && 'Amharic-font'
                                    )}>
                                        {pickLang(isAmharic, content.phaseLabelAm, content.phaseLabel)}
                                    </span>
                                    <span className="text-emerald-300 text-[12px] font-mono font-semibold">
                                        {content.phaseProgress}% {isAmharic ? 'ተጠናቋል' : 'Complete'}
                                    </span>
                                </div>
                                <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        whileInView={{ width: `${content.phaseProgress}%` }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 2, delay: 0.4 }}
                                        className="h-full rounded-full"
                                        style={{ background: 'linear-gradient(90deg, #34D399, #059669)' }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Floating stat card */}
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 5, repeat: Infinity }}
                            className="absolute -top-8 -left-8 bg-white rounded-2xl p-6 shadow-[0_12px_40px_rgba(6,95,70,0.15)] border border-emerald-100 hidden md:block"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center">
                                    <Leaf className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <div className="text-3xl font-black text-slate-900 leading-none">2030</div>
                                    <div className={cn(
                                        'text-xs text-emerald-600 mt-1 font-semibold',
                                        isAmharic ? 'Amharic-font text-xs' : 'uppercase tracking-widest'
                                    )}>
                                        {isAmharic ? 'ሀገራዊ ግብ' : 'National Goal'}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default StrategySection;
