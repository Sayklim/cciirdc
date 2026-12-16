import { pickLang } from '../../lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { HomeContent } from '../../services/homeService';
import { Link } from '../common/LocalizedLink';
import { motion, type Variants } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Cpu, FlaskConical, Microscope, Cog, Scissors, Waves } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SectionHeaderSkeleton, CardSkeleton } from '../common/Skeleton';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const ICON_MAP: Record<string, LucideIcon> = {
    'General':   Microscope,
    'AI':        Cpu,
    'Biology':   FlaskConical,
    'R&D':       Waves,
    'engineering': Cog,
    'Technical': Scissors,
};

/* Cycle through accent colours per card */
const CARD_ACCENTS = [
    { bg: 'bg-emerald-50', border: 'border-emerald-100 hover:border-emerald-300', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-700', num: 'text-emerald-100' },
    { bg: 'bg-teal-50',    border: 'border-teal-100 hover:border-teal-300',       iconBg: 'bg-teal-100',    iconColor: 'text-teal-700',    num: 'text-teal-100'   },
    { bg: 'bg-amber-50',   border: 'border-amber-100 hover:border-amber-300',     iconBg: 'bg-amber-100',   iconColor: 'text-amber-700',   num: 'text-amber-100'  },
    { bg: 'bg-cyan-50',    border: 'border-cyan-100 hover:border-cyan-300',       iconBg: 'bg-cyan-100',    iconColor: 'text-cyan-700',    num: 'text-cyan-100'   },
    { bg: 'bg-lime-50',    border: 'border-lime-100 hover:border-lime-300',       iconBg: 'bg-lime-100',    iconColor: 'text-lime-700',    num: 'text-lime-100'   },
    { bg: 'bg-violet-50',  border: 'border-violet-100 hover:border-violet-300',   iconBg: 'bg-violet-100',  iconColor: 'text-violet-700',  num: 'text-violet-100' },
];

const RDWorksSection = ({ content }: { content: HomeContent | null }) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    if (!content) {
        return (
            <section className="py-28 bg-white">
                <div className="compact-container">
                    <SectionHeaderSkeleton />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {[1, 2, 3].map(i => <CardSkeleton key={i} />)}
                    </div>
                </div>
            </section>
        );
    }

    const rdWorks = content.rdWorks || [];

    const containerVariants: Variants = {
        hidden:  { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const cardVariants: Variants = {
        hidden:  { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
    };

    return (
        <section className="py-32 bg-white relative overflow-hidden">
            <div className="absolute inset-0 dot-grid opacity-50 pointer-events-none" />
            <div className="absolute top-[-10%] right-[-5%] w-[700px] h-[700px] rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(6,95,70,0.06) 0%, transparent 70%)' }} />

            <div className="compact-container relative z-10">
                {/* Header */}
                <header className="mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="badge-green mb-6"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className={cn('font-mono uppercase tracking-widest text-xs', isAmharic && 'Amharic-font text-xs')}>
                            {isAmharic
                                ? (content?.labels?.rdBadgeAm || 'ኢንዱስትሪ ምርምርና ልማት')
                                : (content?.labels?.rdBadge   || 'Research & Development')}
                        </span>
                    </motion.div>

                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                        <motion.h2
                            initial={{ opacity: 0, x: -24 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className={cn(
                                'font-black text-slate-900 leading-tight max-w-2xl',
                                isAmharic
                                    ? 'Amharic-font text-4xl md:text-5xl'
                                    : 'text-4xl md:text-5xl lg:text-6xl'
                            )}
                        >
                            {isAmharic ? (content.rdTitleAm || content.rdTitle) : content.rdTitle}
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0, x: 24 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className={cn(
                                'text-slate-600 text-lg max-w-md leading-relaxed lg:mb-1',
                                isAmharic && 'Amharic-font text-[1.15rem] leading-[1.6]'
                            )}
                        >
                            {isAmharic ? (content.rdDescAm || content.rdDesc) : content.rdDesc}
                        </motion.p>
                    </div>

                    {/* Divider */}
                    <div className="mt-10 h-px bg-gradient-to-r from-emerald-200 via-teal-200 to-transparent" />
                </header>

                {/* Cards grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                >
                    {rdWorks.map((work, idx: number) => {
                        const Icon   = ICON_MAP[work.tag] || Microscope;
                        const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
                        return (
                            <motion.div
                                key={work.id}
                                variants={cardVariants}
                                whileHover={{ y: -6 }}
                                className={cn(
                                    'group relative p-8 rounded-3xl border transition-all duration-300 overflow-hidden',
                                    accent.bg, accent.border
                                )}
                            >
                                {/* Large background number */}
                                <div className={cn(
                                    'absolute top-4 right-6 text-[80px] font-black leading-none pointer-events-none select-none transition-all duration-500',
                                    accent.num
                                )}>
                                    {(idx + 1).toString().padStart(2, '0')}
                                </div>

                                <div className="relative z-10 flex flex-col h-full">
                                    {/* Icon */}
                                    <div className={cn(
                                        'h-14 w-14 rounded-2xl flex items-center justify-center mb-7 transition-all duration-500 group-hover:scale-110',
                                        accent.iconBg
                                    )}>
                                        <Icon className={cn('h-7 w-7', accent.iconColor)} />
                                    </div>

                                    {/* Label + Title */}
                                    <div className="mb-5">
                                        <span className={cn(
                                            'block text-xs font-mono uppercase tracking-widest text-slate-500 mb-2',
                                            isAmharic && 'Amharic-font'
                                        )}>
                                            {pickLang(isAmharic, work.tagAm, work.tag)}
                                        </span>
                                        <h3 className={cn(
                                            'font-bold text-slate-900 text-xl leading-snug',
                                            isAmharic && 'Amharic-font text-2xl'
                                        )}>
                                            {pickLang(isAmharic, work.titleAm, work.title)}
                                        </h3>
                                    </div>

                                    <p className={cn(
                                        'text-slate-600 text-[15px] leading-relaxed mb-8 flex-grow',
                                        isAmharic && 'Amharic-font text-[1.05rem] leading-[1.6]'
                                    )}>
                                        {pickLang(isAmharic, work.descriptionAm, work.description)}
                                    </p>

                                    <div className="pt-5 border-t border-black/[0.06]">
                                        <Link to="/services">
                                            <button className={cn(
                                                'flex items-center gap-2 text-[12px] font-semibold text-slate-500 group-hover:text-emerald-700 transition-colors',
                                                isAmharic && 'Amharic-font'
                                            )}>
                                                {pickLang(isAmharic, content.viewProjectTextAm, content.viewProjectText)}
                                                <ExternalLink className="h-4 w-4" />
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        </section>
    );
};

export default RDWorksSection;
