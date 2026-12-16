import { pickLang } from '../../lib/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, ShieldCheck, Compass, Eye, Award } from 'lucide-react';
import { type AboutContent, type AboutPillar } from '../../services/aboutService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { CardSkeleton } from '../common/Skeleton';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// Static MVV metadata (icons + labels) — merged with dynamic content
const MVV_META = [
    { icon: <Compass className="h-8 w-8" />, label: 'Mission', labelAm: 'ተልዕኮ', ref: 'MISSION' },
    { icon: <Eye className="h-8 w-8" />, label: 'Vision', labelAm: 'ራዕይ', ref: 'VISION' },
    { icon: <Award className="h-8 w-8" />, label: 'Values', labelAm: 'እሴቶች', ref: 'VALUES' },
];

const DEFAULT_PILLARS: AboutPillar[] = [
    {
        id: 'm1', ref: 'MISSION',
        title: 'Modernizing Industry', titleAm: 'የኢንዱስትሪ ማዘመን',
        desc: "To empower Ethiopia's chemical and construction inputs sector through technical excellence, innovative research, and sustainable development to achieve global competitiveness.",
        descAm: 'በቴክኒክ ብቃት፣ በፈጠራ ምርምር እና በዘላቂ ልማት የኢትዮጵያን የኬሚካል እና ኮንስትራክሽን ግብዓቶች ዘርፍ በማጠናከር ዓለም አቀፍ ተወዳዳሪነትን ማረጋገጥ።',
    },
    {
        id: 'v1', ref: 'VISION',
        title: "Africa's Industry Hub", titleAm: 'አፍሪካ የኢንዱስትሪ ማዕከል',
        desc: "To become East Africa's leading center of excellence for chemical and construction inputs research and the primary driver of manufacturing innovation by 2035.",
        descAm: 'እ.ኤ.አ. በ2035 በምስራቅ አፍሪካ ቀዳሚ የኬሚካል እና ኮንስትራክሽን ግብዓቶች ምርምር ማዕከል እና ለማምረት ፈጠራ ዋና መሪ መሆን።',
    },
    {
        id: 'val1', ref: 'VALUES',
        title: 'Strategic Values', titleAm: 'ስልታዊ እሴቶች',
        desc: 'Technical Integrity, Sustainable Innovation, Quality Precision, and Collaborative Growth in the industrial ecosystem.',
        descAm: 'ቴክኒካዊ ታማኝነት፣ ዘላቂ ፈጠራ፣ ጥራት ያለው ትክክለኛነት፣ እና በኢንዱስትሪ ስርዓቱ ውስጥ አብሮ ማደግ።',
    },
];

interface Props {
    content: AboutContent['strategicPillar'] | null;
    pillars?: AboutPillar[];
}

const StrategicPillarSection = ({ content, pillars = [] }: Props) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    const displayPillars = (pillars && pillars.length >= 3)
        ? pillars.slice(0, 3).map((p, i) => ({ ...p, ...MVV_META[i] }))
        : DEFAULT_PILLARS.map((p, i) => ({ ...p, ...MVV_META[i] }));

    return (
        <section className="bg-white border-b border-gray-100 relative overflow-hidden">
            <div className="absolute inset-0 pattern-technical-grid opacity-100 z-0 pointer-events-none" />

            {/* ── MISSION / VISION / VALUES ─────────────────────────────────── */}
            <div className="compact-container relative z-10 pt-32 pb-20">
                <header className="mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-gray-50 border border-gray-100 mb-8"
                    >
                        <span className="h-2 w-2 bg-[#c5a059] rounded-full" />
                        <span className="font-technical text-xs text-[#003366] uppercase tracking-[0.2em]">
                            {isAmharic ? 'ስትራቴጂካዊ ራዕይ' : 'Strategic Vision'}
                        </span>
                    </motion.div>

                    <h2 className={cn(
                        "text-4xl md:text-5xl font-black text-[#0a0a0a] uppercase tracking-tighter leading-[0.85] mb-4",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic ? 'ተልዕኮ፣ ራዕይ' : 'Mission, Vision'}{' '}
                        <span className="text-[#003366]">{isAmharic ? 'እና እሴቶች' : '& Values'}</span>
                    </h2>
                    <p className={cn(
                        "font-technical text-xs text-gray-400 uppercase tracking-widest font-black",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic ? 'ተልዕኮ፣ ራዕይ እና እሴቶች' : 'Mission, Vision & Values Spectrum'}
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    {displayPillars.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1, duration: 0.6 }}
                            className="group relative flex flex-col"
                        >
                            <div className="industrial-card p-12 h-full flex flex-col">
                                <div className="absolute top-0 right-0 p-8 text-5xl font-black text-gray-50/50 group-hover:text-[#003366]/5 transition-colors pointer-events-none italic">
                                    {(i + 1).toString().padStart(2, '0')}
                                </div>

                                <div className="mb-10 text-[#003366] group-hover:text-[#c5a059] transition-colors duration-500">
                                    {item.icon}
                                </div>

                                <div className="mb-6">
                                    <span className="font-technical text-xs text-[#c5a059] uppercase tracking-[0.3em] mb-4 block font-black">
                                        {pickLang(isAmharic, item.labelAm, item.label)}
                                    </span>
                                    <h3 className={cn(
                                        "text-2xl font-black text-[#0a0a0a] leading-tight uppercase tracking-tight group-hover:text-[#003366] transition-colors duration-500",
                                        isAmharic && "Amharic-font"
                                    )}>
                                        {pickLang(isAmharic, item.titleAm, item.title)}
                                    </h3>
                                </div>

                                <p className={cn(
                                    "text-sm text-gray-500 font-medium leading-relaxed mb-12 flex-grow",
                                    isAmharic && "Amharic-font text-base"
                                )}>
                                    {pickLang(isAmharic, item.descAm, item.desc)}
                                </p>

                                <div className="pt-8 border-t border-gray-50">
                                    <div className="flex items-center justify-between">
                                        <span className="font-technical text-xs text-gray-300 uppercase tracking-widest font-black">
                                            {item.ref}
                                        </span>
                                        <div className="h-2 w-2 bg-[#c5a059] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* ── STRATEGIC PILLAR ─────────────────────────────────────────── */}
            {content && (content.title || content.titleAm) && (
                <div className="compact-container relative z-10 pb-32">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="industrial-card rounded-[4rem] overflow-hidden bg-white border-white p-0 relative"
                    >
                        <div className="lg:flex relative z-10">
                            <div className="lg:w-1/2 p-12 md:p-20 flex flex-col justify-center">
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gray-50 border border-gray-100 mb-8 w-fit"
                                >
                                    <ShieldCheck className="h-3.5 w-3.5 text-[#c5a059]" />
                                    <span className="font-technical text-xs text-[#003366] uppercase tracking-widest">STRATEGIC_PILLAR_ALPHA</span>
                                </motion.div>

                                <h2 className={cn(
                                    "text-4xl md:text-5xl font-black text-[#0a0a0a] uppercase tracking-tighter leading-none mb-8",
                                    isAmharic && "Amharic-font"
                                )}>
                                    {pickLang(isAmharic, content.titleAm, content.title)}
                                </h2>

                                <p className={cn(
                                    "text-base text-gray-500 font-medium leading-relaxed mb-12 border-l-4 border-[#003366] pl-8",
                                    isAmharic && "Amharic-font"
                                )}>
                                    {pickLang(isAmharic, content.descAm, content.desc)}
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    {(pickLang(isAmharic, content.pointsAm, content.points)).map((point, i) => (
                                        <motion.div
                                            key={i}
                                            whileHover={{ x: 5 }}
                                            className="flex items-center space-x-4 group"
                                        >
                                            <div className="h-6 w-6 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-[#003366] group-hover:text-white transition-all">
                                                <CheckCircle2 className="h-3 w-3" />
                                            </div>
                                            <span className={cn(
                                                "text-xs font-black tracking-widest uppercase text-[#0a0a0a] group-hover:text-[#003366] transition-colors",
                                                isAmharic && "Amharic-font"
                                            )}>
                                                {point}
                                            </span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                            <div className="lg:w-1/2 relative min-h-[500px] overflow-hidden group">
                                <img loading="lazy" decoding="async"
                                    src={content.imageUrl || "/images/factory.webp"}
                                    className="absolute inset-0 w-full h-full object-cover transition-all duration-1000 group-hover:scale-105"
                                    alt="Strategic Vision"
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent lg:block hidden opacity-60 pointer-events-none" />
                                <div className="absolute inset-0 bg-[#003366]/5 group-hover:bg-transparent transition-colors duration-700" />
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Show skeleton only when loading the pillar for the first time */}
            {!content && (
                <div className="compact-container relative z-10 pb-32">
                    <CardSkeleton className="h-[600px] rounded-[4rem]" />
                </div>
            )}
        </section>
    );
};

export default StrategicPillarSection;
