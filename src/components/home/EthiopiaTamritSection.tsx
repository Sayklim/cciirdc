import { pickLang } from '../../lib/utils';
import { Link } from '../common/LocalizedLink';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, TrendingUp } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Skeleton, ImageSkeleton } from '../common/Skeleton';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface EthiopiaTamritProps {
    content: undefined | {
        title: string; titleAm: string;
        subtitle: string; subtitleAm: string;
        description: string; descriptionAm: string;
        buttonText: string; buttonTextAm: string;
        imageUrl: string;
    };
}

const EthiopiaTamritSection = ({ content }: EthiopiaTamritProps) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    if (!content) {
        return (
            <section className="py-32 bg-white">
                <div className="compact-container">
                    <div className="flex flex-col lg:flex-row items-center gap-24">
                        <ImageSkeleton className="lg:w-1/2 h-[560px]" />
                        <div className="lg:w-1/2 space-y-6">
                            <Skeleton className="h-6 w-32 rounded-full" />
                            <Skeleton className="h-14 w-3/4" />
                            <Skeleton className="h-28 w-full" />
                            <div className="flex gap-4">
                                <Skeleton className="h-16 w-1/2 rounded-2xl" />
                                <Skeleton className="h-16 w-1/2 rounded-2xl" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    const highlights = [
        { en: 'Construction Material Innovation',   am: 'የኮንስትራክሽን ማቴሪያል ፈጠራ' },
        { en: 'Industrial Chemical Synthesis',      am: 'የኢንዱስትሪ ኬሚካል ውህደት' },
        { en: 'Quality Assurance & Standards',       am: 'የጥራት ማረጋገጫ እና ደረጃዎች' },
    ];

    return (
        <section className="py-32 relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #F0FDF9 0%, #ffffff 50%, #FAFFF9 100%)' }}>
            {/* Decorative elements */}
            <div className="absolute inset-0 dot-grid opacity-50 pointer-events-none" />
            <div className="absolute -bottom-32 -left-32 w-[600px] h-[600px] rounded-full bg-emerald-50 blur-[100px] opacity-60 pointer-events-none" />

            <div className="compact-container relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-20 xl:gap-32">

                    {/* ── Left: Image ── */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75 }}
                        className="lg:w-1/2 relative group"
                    >
                        <div className="relative rounded-[2.5rem] overflow-hidden shadow-[0_24px_80px_rgba(6,95,70,0.12)]">
                            <img decoding="async"
                                src={content.imageUrl || '/images/factory.webp'}
                                alt="Ethiopia Industry"
                                className="w-full h-[560px] object-cover transition-transform duration-1000 group-hover:scale-105"
                                loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/50 via-transparent to-transparent" />

                            {/* Flag stripe accent */}
                            <div className="absolute top-0 left-0 right-0 h-1.5 flex">
                                <div className="flex-1 bg-emerald-600" />
                                <div className="flex-1 bg-amber-400" />
                                <div className="flex-1 bg-red-600" />
                            </div>
                        </div>

                        {/* Floating card */}
                        <motion.div
                            animate={{ y: [0, -12, 0] }}
                            transition={{ duration: 5, repeat: Infinity }}
                            className="absolute -bottom-8 -right-8 bg-white rounded-2xl p-5 shadow-[0_12px_40px_rgba(6,95,70,0.15)] border border-emerald-100 hidden md:flex items-center gap-4"
                        >
                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center shrink-0">
                                <TrendingUp className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <p className={cn(
                                    'text-xs text-slate-500 mb-0.5',
                                    isAmharic ? 'Amharic-font text-[12px]' : 'uppercase tracking-widest font-mono font-semibold'
                                )}>
                                    {isAmharic ? 'ፈጣን ዕድገት' : 'Industry Growth'}
                                </p>
                                <p className={cn(
                                    'font-black text-slate-900 text-[17px]',
                                    isAmharic && 'Amharic-font text-[18px]'
                                )}>
                                    {isAmharic ? 'የምርት ማዕከል' : 'Production Hub'}
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* ── Right: Content ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75 }}
                        className="lg:w-1/2"
                    >
                        <div className="badge-green mb-6">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <span className={cn('font-mono uppercase tracking-widest text-xs', isAmharic && 'Amharic-font')}>
                                {pickLang(isAmharic, content.subtitleAm, content.subtitle)}
                            </span>
                        </div>

                        <h2 className={cn(
                            'font-black text-slate-900 mb-4 leading-tight',
                            isAmharic
                                ? 'Amharic-font text-4xl md:text-5xl leading-[1.2]'
                                : 'text-4xl md:text-5xl lg:text-6xl tracking-tight'
                        )}>
                            {pickLang(isAmharic, content.titleAm, content.title)}
                        </h2>

                        {/* Accent bar */}
                        <div className="h-1 w-16 rounded-full mb-8" style={{ background: 'linear-gradient(90deg, #059669, #0891B2)' }} />

                        <p className={cn(
                            'text-slate-600 text-lg leading-relaxed mb-10',
                            isAmharic && 'Amharic-font text-[1.1rem] leading-[1.65]'
                        )}>
                            {pickLang(isAmharic, content.descriptionAm, content.description)}
                        </p>

                        {/* Highlights */}
                        <ul className="space-y-4 mb-10">
                            {highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-3">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                                    <span className={cn(
                                        'text-slate-700 text-[15px] font-medium',
                                        isAmharic && 'Amharic-font text-[1.05rem]'
                                    )}>
                                        {isAmharic ? h.am : h.en}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-4 mb-10">
                            <div className="p-5 rounded-2xl border border-emerald-100 bg-emerald-50">
                                <p className="text-3xl font-black text-emerald-700">100%</p>
                                <p className={cn(
                                    'text-xs text-emerald-700 mt-1.5',
                                    isAmharic ? 'Amharic-font text-[12px]' : 'uppercase tracking-widest font-medium'
                                )}>
                                    {isAmharic ? 'ሀገራዊ ትስስር' : 'Local Integration'}
                                </p>
                            </div>
                            <div className="p-5 rounded-2xl border border-amber-100 bg-amber-50">
                                <p className="text-3xl font-black text-amber-700">P1</p>
                                <p className={cn(
                                    'text-xs text-amber-700 mt-1.5',
                                    isAmharic ? 'Amharic-font text-[12px]' : 'uppercase tracking-widest font-medium'
                                )}>
                                    {isAmharic ? 'የሥራ ደረጃ' : 'Phase Status'}
                                </p>
                            </div>
                        </div>

                        <Link to="/contact">
                            <motion.button
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                className="btn-primary text-[13px] font-semibold"
                            >
                                <span className={cn(isAmharic && 'Amharic-font')}>
                                    {pickLang(isAmharic, content.buttonTextAm, content.buttonText)}
                                </span>
                                <ArrowRight className="h-4 w-4" />
                            </motion.button>
                        </Link>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default EthiopiaTamritSection;
