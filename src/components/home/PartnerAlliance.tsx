import { pickLang } from '../../lib/utils';
import type { HomeContent } from '../../services/homeService';
import { motion } from 'framer-motion';
import { Cpu, Building, GraduationCap, Settings, Globe, Rocket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { PartnerAllianceSkeleton } from '../common/Skeleton';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const iconMap = {
    Cpu:          <Cpu          className="h-7 w-7" />,
    Building:     <Building     className="h-7 w-7" />,
    GraduationCap:<GraduationCap className="h-7 w-7" />,
    Settings:     <Settings     className="h-7 w-7" />,
    Globe:        <Globe        className="h-7 w-7" />,
    Rocket:       <Rocket       className="h-7 w-7" />,
};

const PartnerAlliance = ({ content }: { content: HomeContent | null }) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    if (!content) return <PartnerAllianceSkeleton />;

    const partnersRaw = content.partners || [];
    const partners = partnersRaw.map((p) => ({
        ...p,
        name: pickLang(isAmharic, p.nameAm, p.name),
        logo: p.logoImage
            ? <img src={p.logoImage} alt={pickLang(isAmharic, p.nameAm, p.name)} className="h-full w-full object-contain p-2" loading="lazy" />
            : iconMap[p.logoType as keyof typeof iconMap],
    }));

    return (
        <section className="py-16 lg:py-20 relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #F0FDF9 0%, #ffffff 100%)' }}>
            {/* Background */}
            <div className="absolute inset-0 stripe-pattern opacity-60 pointer-events-none" />

            <div className="compact-container relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

                    {/* Left: Label */}
                    <div className="shrink-0 text-center lg:text-left lg:max-w-[260px]">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="badge-green mb-5"
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <span className={cn('font-mono text-xs', isAmharic && 'Amharic-font')}>
                                {isAmharic ? (content.alliancesTitleAm || 'የአጋርነት ትስስር') : (content.alliancesTitle || 'Alliance Network')}
                            </span>
                        </motion.div>

                        <motion.h2
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.08 }}
                            className={cn(
                                'font-bold text-slate-900 leading-tight',
                                isAmharic
                                    ? 'Amharic-font text-2xl md:text-3xl leading-[1.3]'
                                    : 'text-2xl md:text-3xl'
                            )}
                        >
                            {isAmharic
                                ? (content.alliancesSubtitleAm || content.alliancesSubtitle)
                                : content.alliancesSubtitle}
                        </motion.h2>
                    </div>

                    {/* Divider */}
                    <div className="hidden lg:block h-20 w-px bg-gradient-to-b from-transparent via-slate-200 to-transparent" />

                    {/* Right: partner logos in a plain wrapped row (no auto-scrolling) */}
                    <ul className="flex flex-grow flex-wrap items-start gap-6">
                        {partners.map((partner, i: number) => (
                            <li key={i} className="flex flex-col items-center gap-3">
                                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-slate-200 bg-white p-3">
                                    <div className={cn('h-full w-full', !partner.logoImage && 'text-slate-600')}>
                                        {partner.logo}
                                    </div>
                                </div>
                                <span className={cn(
                                    'max-w-[96px] text-center text-sm font-semibold leading-tight text-slate-700',
                                    isAmharic && 'Amharic-font'
                                )}>
                                    {partner.name}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
};

export default PartnerAlliance;
