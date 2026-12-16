import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
    Compass, Eye, CheckCircle2,
    Layers, Palette, Dna, Zap, Beaker, FlaskConical,
    Microscope, Factory, Cpu, BookOpen, Globe, TrendingUp,
    Mail, Linkedin, Sparkles
} from 'lucide-react';
import { aboutService, type AboutContent, type AboutSubsector, type AboutSectionMeta } from '../services/aboutService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

const ICON_MAP: Record<string, React.ElementType> = {
    Layers, Palette, Dna, Zap, Beaker, FlaskConical,
    Microscope, Factory, Cpu, BookOpen, Globe, TrendingUp
};

const MVV_META = [
    { icon: <Compass className="h-7 w-7" />, label: 'Mission', labelAm: 'ተልዕኮ',  ref: 'MISSION',  color: 'from-emerald-600 to-teal-500' },
    { icon: <Eye     className="h-7 w-7" />, label: 'Vision',  labelAm: 'ራዕይ',   ref: 'VISION',   color: 'from-amber-500 to-orange-400' },
];

const FALLBACK_SUBSECTORS: AboutSubsector[] = [
    { id: 'ss1', title: 'Research & Development',       titleAm: 'የምርምርና ልማት ስራዎች',             desc: 'Conducting studies to replace imported inputs with local products.', descAm: 'የገቢ ምርቶችን በሀገር ውስጥ ምርቶች ለመተካት የሚያስችሉ ጥናቶችን ማድረግ።', icon: 'Dna'    },
    { id: 'ss2', title: 'Laboratory Testing',           titleAm: 'የላቦራቶሪ ምርመራ',                 desc: 'Quality inspection and certification for industrial materials.',    descAm: 'ለኢንዱስትሪ ግብዓቶች የጥራት ፍተሻ እና የምስክር ወረቀት መስጠት።',   icon: 'Zap'    },
    { id: 'ss3', title: 'Tech Transfer',                titleAm: 'የቴክኖሎጂ ሽግግር',                 desc: 'Introducing new technologies and green industry practices.',        descAm: 'አዳዲስ ቴክኖሎጂዎችን እና የአረንጓዴ ኢንዱስትሪ አሰራሮችን ማስተዋወቅ።', icon: 'Layers' },
    { id: 'ss4', title: 'Policy Formulation',           titleAm: 'የፖሊሲ ግብዓት',                     desc: 'Evaluating industrial status to suggest strategic ideas.',         descAm: 'የኢንዱስትሪውን ሁኔታ በመገምገም ስልታዊ የፖሊሲ ሃሳቦችን ማቅረብ።',   icon: 'Palette'},
];

const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay },
});

const About = () => {
    const [content, setContent] = useState<AboutContent | null>(null);
    const { i18n } = useTranslation();
    const am = i18n.language === 'am';

    useEffect(() => {
        aboutService.getAboutContent().then(setContent);
    }, []);

    const header     = content?.header;
    const pillars    = content?.operationalPillars ?? [];
    const strategic  = content?.strategicPillar;
    const leaders    = content?.leaders ?? [];
    const subsectors = (content?.subsectors?.length ? content.subsectors : FALLBACK_SUBSECTORS);
    const meta       = content?.sectionMeta;

    const m = (en: keyof AboutSectionMeta, amKey: keyof AboutSectionMeta): string => {
        if (!meta) return '';
        return am ? String(meta[amKey] || meta[en]) : String(meta[en]);
    };

    const mvv = MVV_META.map((base, i) => ({
        ...base,
        title: pillars[i] ? (am ? pillars[i].titleAm : pillars[i].title) : '',
        desc:  pillars[i] ? (am ? pillars[i].descAm  : pillars[i].desc)  : '',
    }));

    return (
        <div className="bg-white min-h-screen">

            {/* ── 1 · HERO ── */}
            <section className="relative pt-24 pb-28 lg:pt-32 lg:pb-36 overflow-hidden">
                {/* Background Decor */}
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/40 to-white" />
                <div className="absolute inset-0 dot-grid opacity-50 z-0 pointer-events-none" />
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/5 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />

                <div className="compact-container relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
                            <div className="badge-green mb-8">
                                <Sparkles className="h-3 w-3 text-emerald-600" />
                                <span className={cn('font-mono uppercase tracking-[0.2em] text-[10px]', am && 'Amharic-font text-[11px]')}>
                                    {m('heroBadge', 'heroBadgeAm') || (am ? 'ስለ እኛ' : 'Institutional Overview')}
                                </span>
                            </div>

                            <h1 className={cn(
                                'font-black text-slate-900 leading-tight mb-8',
                                am ? 'Amharic-font text-4xl md:text-6xl leading-[1.2]' : 'text-5xl md:text-7xl lg:text-8xl tracking-tight'
                            )}>
                                {header ? (am ? header.titleAm : header.title) : 'Institutional Overview'}
                            </h1>

                            <div className="border-l-4 border-emerald-600 pl-8 space-y-6">
                                <p className={cn('text-xl text-slate-800 font-bold leading-relaxed', am && 'Amharic-font text-2xl')}>
                                    {header ? (am ? header.p1Am : header.p1) : ''}
                                </p>
                                <p className={cn('text-slate-500 font-medium leading-relaxed', am && 'Amharic-font text-lg')}>
                                    {header ? (am ? header.p2Am : header.p2) : ''}
                                </p>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="relative">
                            <div className="relative rounded-[3rem] overflow-hidden shadow-[0_32px_100px_rgba(6,95,70,0.12)] group border border-emerald-100 bg-white">
                                <img
                                    src={header?.imageUrl || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200'}
                                    className="w-full h-[520px] object-cover transition-transform duration-[2s] group-hover:scale-105"
                                    alt="About CCIIRDC"
                                />
                                {header && (
                                    <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-emerald-950 via-emerald-950/40 to-transparent">
                                        <div className="flex items-end gap-3">
                                            <div className="text-6xl font-black text-white italic leading-none">{header.stats.value}</div>
                                            <div className={cn(
                                                'font-mono text-[11px] text-emerald-400 uppercase tracking-widest font-bold pb-1',
                                                am && 'Amharic-font'
                                            )}>
                                                {am ? header.stats.labelAm : header.stats.label}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            {/* Floating decoration */}
                            <div className="absolute -bottom-10 -left-10 h-32 w-32 bg-emerald-600/10 rounded-full blur-3xl" />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ── 2 · STRATEGIC FRAMEWORK ── */}
            <section className="py-32 relative overflow-hidden bg-slate-50/50">
                <div className="compact-container relative z-10">
                    <motion.div {...fadeUp()} className="mb-20 text-center max-w-3xl mx-auto">
                        <div className="badge-green mx-auto mb-6">
                            <Sparkles className="h-3 w-3 text-emerald-600" />
                            <span className={cn('font-mono uppercase tracking-[0.2em] text-[10px]', am && 'Amharic-font text-[11px]')}>
                                {m('frameworkBadge', 'frameworkBadgeAm') || (am ? 'ስትራቴጂካዊ መዋቅር' : 'Strategic Framework')}
                            </span>
                        </div>
                        <h2 className={cn(
                            'font-black text-slate-900 leading-tight mb-6',
                            am ? 'Amharic-font text-4xl md:text-5xl leading-[1.2]' : 'text-4xl md:text-5xl lg:text-6xl tracking-tight'
                        )}>
                            {m('frameworkTitle', 'frameworkTitleAm') || (am ? 'ተልዕኮ፣ ራዕይ' : 'Mission, Vision')}{' '}
                            <span className="text-emerald-700">
                                {m('frameworkHighlight', 'frameworkHighlightAm') || (am ? 'እና እይታ' : '& Outlook')}
                            </span>
                        </h2>
                    </motion.div>

                    {/* Mission & Vision Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-20">
                        {mvv.map((item, i) => (
                            <motion.div key={i} {...fadeUp(i * 0.15)} className="group sci-card p-12 relative overflow-hidden bg-white">
                                <div className="absolute top-0 right-0 p-8 text-8xl font-black text-slate-50 group-hover:text-emerald-500/5 transition-colors pointer-events-none select-none">
                                    {(i + 1).toString().padStart(2, '0')}
                                </div>
                                <div className={cn(
                                    'h-16 w-16 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br shadow-lg mb-10 transition-transform duration-500 group-hover:scale-110',
                                    item.color
                                )}>
                                    {item.icon}
                                </div>
                                <span className={cn(
                                    'text-[10px] font-bold text-emerald-600 uppercase tracking-[0.3em] mb-4 block',
                                    am && 'Amharic-font'
                                )}>
                                    {am ? item.labelAm : item.label}
                                </span>
                                <h3 className={cn('text-3xl font-black text-slate-900 leading-tight mb-6 group-hover:text-emerald-700 transition-colors', am && 'Amharic-font')}>
                                    {item.title}
                                </h3>
                                <p className={cn('text-lg text-slate-500 font-medium leading-relaxed mb-8', am && 'Amharic-font text-xl')}>
                                    {item.desc}
                                </p>
                                <div className="h-1 w-12 bg-emerald-100 rounded-full group-hover:w-full transition-all duration-700 group-hover:bg-emerald-600" />
                            </motion.div>
                        ))}
                    </div>

                    {/* Strategic Outlook Banner */}
                    {strategic && (strategic.title || strategic.titleAm) && (
                        <motion.div {...fadeUp()} className="sci-card rounded-[3rem] overflow-hidden p-0 relative bg-white border border-emerald-100 shadow-[0_20px_60px_rgba(6,95,70,0.08)]">
                            <div className="lg:flex">
                                <div className="lg:w-1/2 p-12 md:p-16 xl:p-20 flex flex-col justify-center bg-white relative z-10">
                                    <div className="badge-green mb-8 w-fit">
                                        <TrendingUp className="h-3 w-3 text-emerald-600" />
                                        <span className={cn('font-mono uppercase tracking-widest text-[10px]', am && 'Amharic-font text-[11px]')}>
                                            {am ? 'ስትራቴጂካዊ ዕቅድ' : 'Strategic Outlook'}
                                        </span>
                                    </div>
                                    <h2 className={cn(
                                        'font-black text-slate-900 leading-tight mb-8',
                                        am ? 'Amharic-font text-4xl md:text-5xl' : 'text-4xl md:text-5xl'
                                    )}>
                                        {am ? strategic.titleAm : strategic.title}
                                    </h2>
                                    <p className={cn('text-lg text-slate-500 font-medium leading-relaxed mb-10 border-l-4 border-emerald-600 pl-8', am && 'Amharic-font')}>
                                        {am ? strategic.descAm : strategic.desc}
                                    </p>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        {(am ? strategic.pointsAm : strategic.points).map((pt, i) => (
                                            <div key={i} className="flex items-center gap-3 group">
                                                <div className="h-6 w-6 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all shrink-0">
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                </div>
                                                <span className={cn('text-[11px] font-bold uppercase tracking-wider text-slate-700 group-hover:text-emerald-700 transition-colors', am && 'Amharic-font text-[13px]')}>
                                                    {pt}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="lg:w-1/2 relative min-h-[520px] overflow-hidden group">
                                    <img
                                        src={strategic.imageUrl || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=90&w=1200'}
                                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110"
                                        alt="Strategic Vision"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-r from-white via-white/20 to-transparent lg:block hidden z-10 pointer-events-none" />
                                    <div className="absolute inset-0 bg-emerald-900/10 group-hover:bg-transparent transition-colors duration-1000" />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>
            </section>

            {/* ── 3 · OPERATIONS & LEADERSHIP ── */}
            <section className="py-32 relative overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-emerald-50 blur-[100px] rounded-full -translate-x-1/2 pointer-events-none" />
                
                <div className="compact-container relative z-10">
                    <motion.div {...fadeUp()} className="mb-20">
                        <div className="badge-green mb-6">
                            <Sparkles className="h-3 w-3 text-emerald-600" />
                            <span className={cn('font-mono uppercase tracking-[0.2em] text-[10px]', am && 'Amharic-font text-[11px]')}>
                                {m('opsBadge', 'opsBadgeAm') || (am ? 'ተቋማዊ ክንውኖች' : 'Institutional Operations')}
                            </span>
                        </div>
                        <h2 className={cn(
                            'font-black text-slate-900 leading-tight mb-6',
                            am ? 'Amharic-font text-4xl md:text-6xl leading-[1.2]' : 'text-4xl md:text-6xl lg:text-7xl tracking-tighter'
                        )}>
                            {m('opsTitle', 'opsTitleAm') || (am ? 'ክንውኖች እና' : 'Operations &')}{' '}
                            <span className="text-emerald-700">{m('opsHighlight', 'opsHighlightAm') || (am ? 'አመራር' : 'Governance')}</span>
                        </h2>
                        <p className={cn('text-lg text-slate-500 font-medium max-w-2xl leading-relaxed', am && 'Amharic-font text-xl')}>
                            {m('opsSubtitle', 'opsSubtitleAm') || (am
                                ? 'ማዕከሉ በልዩ የኢንዱስትሪ ዘርፎች ላይ ትኩረት በማድረግ፣ ለላቀ የኢንዱስትሪ ውጤት የሚተጋ አመራር አለው።'
                                : 'CCIIRDC operates across specialized domains while maintaining a visionary leadership structure dedicated to industrial excellence.')}
                        </p>
                    </motion.div>

                    {/* Subsectors */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-24">
                        {subsectors.map((sector, i) => {
                            const IconComp = ICON_MAP[sector.icon] ?? Layers;
                            return (
                                <motion.div key={sector.id} {...fadeUp(i * 0.1)} className="group sci-card p-10 flex flex-col bg-white hover:bg-emerald-50/50 transition-all duration-500">
                                    <div className="h-16 w-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-700 mb-8 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 shadow-sm">
                                        <IconComp className="h-8 w-8" />
                                    </div>
                                    <h3 className={cn('text-xl font-black text-slate-900 leading-tight mb-4 group-hover:text-emerald-700 transition-colors', am && 'Amharic-font')}>
                                        {am ? sector.titleAm : sector.title}
                                    </h3>
                                    <p className={cn('text-[15px] text-slate-500 font-medium leading-relaxed flex-grow', am && 'Amharic-font text-[16px]')}>
                                        {am ? sector.descAm : sector.desc}
                                    </p>
                                    <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                                        <span className="font-mono text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Service Specialty</span>
                                        <div className="h-2 w-2 rounded-full bg-emerald-400" />
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Leadership */}
                    {leaders.length > 0 && (
                        <div>
                            <div className="flex items-center gap-4 mb-12">
                                <div className="h-px flex-grow bg-slate-100" />
                                <h3 className={cn('font-mono text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]', am && 'Amharic-font')}>Leadership Team</h3>
                                <div className="h-px flex-grow bg-slate-100" />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                {leaders.map((leader, i) => (
                                    <motion.div
                                        key={leader.id ?? i}
                                        {...fadeUp(i * 0.1)}
                                        whileHover="hover"
                                        className="group relative h-[500px] rounded-[2.5rem] overflow-hidden bg-slate-900 shadow-xl"
                                    >
                                        <motion.img
                                            src={leader.image}
                                            variants={{ hover: { scale: 1.1, opacity: 0.8 } }}
                                            initial={{ scale: 1, opacity: 0.7 }}
                                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                            className="absolute inset-0 w-full h-full object-cover"
                                            alt={leader.name}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/20 to-transparent" />

                                        {/* Bottom info */}
                                        <motion.div
                                            variants={{ hover: { y: -100 } }}
                                            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                            className="absolute inset-x-0 bottom-0 p-8 z-20"
                                        >
                                            <h3 className={cn('text-2xl font-black text-white leading-tight mb-2', am && 'Amharic-font')}>
                                                {am ? leader.nameAm : leader.name}
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <div className="h-px w-6 bg-emerald-500" />
                                                <p className={cn('text-[11px] font-bold text-emerald-400 uppercase tracking-widest', am && 'Amharic-font')}>
                                                    {am ? leader.roleAm : leader.role}
                                                </p>
                                            </div>
                                        </motion.div>

                                        {/* Slide up detail */}
                                        <motion.div
                                            variants={{ hover: { y: 0 } }}
                                            initial={{ y: '100%' }}
                                            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                            className="absolute inset-x-0 bottom-0 h-32 p-8 bg-white flex flex-col justify-between z-30"
                                        >
                                            <p className={cn('text-sm text-slate-500 font-medium italic line-clamp-2', am && 'Amharic-font')}>
                                                "{am ? leader.bioAm : leader.bio}"
                                            </p>
                                            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                                <div className="flex gap-4">
                                                    <Linkedin className="h-4 w-4 text-emerald-700 cursor-pointer hover:text-amber-500 transition-colors" />
                                                    <Mail className="h-4 w-4 text-emerald-700 cursor-pointer hover:text-amber-500 transition-colors" />
                                                </div>
                                                <div className="h-1.5 w-1.5 bg-emerald-600 rounded-full" />
                                            </div>
                                        </motion.div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default About;
