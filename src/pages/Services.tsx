import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Cpu,
    Shield,
    Database,
    Binary,
    Send,
    Activity,
    Settings,
    Zap,
    ShieldCheck,
    Microscope,
    ChevronRight,
    ArrowUpRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { serviceService, type ServiceContent } from '../services/serviceService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Services = () => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [content, setContent] = useState<ServiceContent | null>(null);

    useEffect(() => {
        const fetchContent = async () => {
            const data = await serviceService.getServiceContent();
            setContent(data);
        };
        fetchContent();
        window.scrollTo(0, 0);
    }, []);

    const getIcon = (tag: string) => {
        switch (tag) {
            case 'R&D': return <Microscope className="h-8 w-8" />;
            case 'Technical': return <Settings className="h-8 w-8" />;
            case 'Capacity': return <Zap className="h-8 w-8" />;
            case 'Support': return <ShieldCheck className="h-8 w-8" />;
            default: return <Activity className="h-8 w-8" />;
        }
    };

    const isReady = !!content;

    return (
        <div className="min-h-screen bg-white">
            
            {/* ── Hero Section ── */}
            <section className="relative pt-24 pb-32 lg:pt-32 lg:pb-44 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/50 to-white" />
                <div className="absolute inset-0 dot-grid opacity-50 z-0 pointer-events-none" />
                <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-emerald-600/5 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
                
                <div className="compact-container relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-32 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="badge-green mb-10">
                                <span className={cn('font-mono uppercase tracking-widest text-[10px]', isAmharic && 'Amharic-font text-[11px]')}>
                                    {isAmharic ? 'የአገልግሎት ማዕቀፍ' : 'Technical Service Overview'}
                                </span>
                            </div>

                            <h1 className={cn(
                                "font-black text-slate-900 leading-tight mb-10",
                                isAmharic ? "Amharic-font text-4xl md:text-6xl lg:text-7xl leading-[1.2]" : "text-6xl md:text-8xl lg:text-9xl tracking-tighter"
                            )}>
                                {isReady ? (isAmharic ? content.header.titleAm : content.header.title) : "Institutional Services"}
                            </h1>

                            <p className={cn(
                                "text-xl md:text-2xl text-slate-600 font-medium leading-relaxed mb-12 max-w-xl border-l-4 border-emerald-600 pl-10",
                                isAmharic && "Amharic-font"
                            )}>
                                {isReady ? (isAmharic ? content.header.subtitleAm : content.header.subtitle) : "Explore our range of specialized industrial solutions."}
                            </p>

                            <motion.button
                                whileHover={{ scale: 1.05, y: -4 }}
                                whileTap={{ scale: 0.95 }}
                                className="btn-primary text-[13px] font-semibold px-12 py-5"
                                onClick={() => document.getElementById('matrix')?.scrollIntoView({ behavior: 'smooth' })}
                            >
                                {isAmharic ? "አገልግሎቶችን ያስሱ" : "Explore Matrix"}
                                <ChevronRight className="h-5 w-5" />
                            </motion.button>
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 relative">
                            {[
                                { icon: <Cpu className="h-10 w-10" />, label: isAmharic ? 'ተቋማዊ አቅም' : 'Core Capacity', val: "100%", sub: isAmharic ? 'ምርምር' : "RESEARCH", color: "from-emerald-600 to-teal-500" },
                                { icon: <Binary className="h-10 w-10" />, label: isAmharic ? 'የዘርፉ ዕውቀት' : 'Sector Insights', val: "Level A", sub: isAmharic ? 'ፈጠራ' : "INNOVATION", color: "from-amber-500 to-orange-400" }
                            ].map((stat, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    transition={{ delay: 0.4 + (i * 0.15), duration: 0.7 }}
                                    className="sci-card p-10 flex flex-col justify-center text-center group bg-white border-emerald-50 shadow-lg"
                                >
                                    <div className={cn(
                                        "mb-6 mx-auto h-20 w-20 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6",
                                        stat.color
                                    )}>
                                        {stat.icon}
                                    </div>
                                    <div className={cn("font-mono text-[9px] text-slate-400 uppercase tracking-[0.3em] mb-4 font-black", isAmharic && "Amharic-font")}>
                                        {stat.label}
                                    </div>
                                    <div className="text-2xl font-black text-slate-900 tracking-tight mb-1 uppercase">
                                        {stat.val}
                                    </div>
                                    <div className="text-[10px] font-bold text-emerald-600 tracking-widest uppercase">
                                        {stat.sub}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Service Matrix Grid ── */}
            <section id="matrix" className="py-32 relative bg-slate-50/50">
                <div className="compact-container relative z-10">
                    <header className="mb-24 text-center max-w-2xl mx-auto">
                        <div className="badge-green mx-auto mb-6">
                            <span className={cn('font-mono uppercase tracking-widest text-[10px]', isAmharic && 'Amharic-font text-[11px]')}>
                                {isAmharic ? "አገልግሎቶች" : "Our Services"}
                            </span>
                        </div>
                         <h2 className={cn(
                            "font-black text-slate-900 leading-tight mb-6",
                            isAmharic ? "Amharic-font text-4xl md:text-5xl leading-[1.2]" : "text-4xl md:text-5xl lg:text-6xl tracking-tight"
                        )}>
                            {isAmharic ? "ተቋማዊ የአገልግሎት ማውጫ" : "Institutional Service Portfolio"}
                        </h2>
                        <div className="h-1.5 w-20 bg-gradient-to-r from-emerald-600 to-teal-500 mx-auto rounded-full" />
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {isReady ? content.items.map((service, i) => (
                            <motion.div
                                key={service.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: (i % 3) * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                className="group sci-card p-0 flex flex-col hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 bg-white"
                            >
                                <Link to={`/services/${service.id}`} className="absolute inset-0 z-30" />
                                
                                <div className="h-72 relative overflow-hidden bg-slate-100">
                                    {service.imageUrl ? (
                                        <img src={service.imageUrl} className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" alt="" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-emerald-100 group-hover:text-emerald-200 transition-colors duration-1000">
                                            <div className="scale-[4] transform group-hover:rotate-12 transition-transform duration-1000">
                                                {getIcon(service.tag)}
                                            </div>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent" />
                                    
                                    <div className="absolute top-6 right-6 z-20">
                                        <div className="h-12 w-12 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 text-emerald-700 shadow-xl group-hover:bg-emerald-600 group-hover:text-white transition-all transform group-hover:rotate-12">
                                            <ArrowUpRight className="h-6 w-6" />
                                        </div>
                                    </div>
                                    <div className="absolute bottom-6 left-6 z-20">
                                        <span className={cn(
                                            "inline-block px-4 py-1.5 rounded-xl bg-emerald-700 text-white font-mono text-[9px] uppercase tracking-widest font-bold shadow-lg",
                                            isAmharic && "Amharic-font"
                                        )}>
                                            {service.category}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-10 flex-grow flex flex-col">
                                    <div className="mb-8 flex items-center justify-between">
                                        <div className="h-14 w-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-700 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                                            {getIcon(service.tag)}
                                        </div>
                                    </div>

                                    <h3 className={cn(
                                        "font-black text-slate-900 leading-tight group-hover:text-emerald-700 transition-colors mb-6",
                                        isAmharic ? "Amharic-font text-2xl" : "text-3xl tracking-tight"
                                    )}>
                                        {isAmharic ? service.titleAm : service.title}
                                    </h3>

                                    <p className={cn(
                                        "text-[15px] text-slate-500 font-medium leading-relaxed mb-8 line-clamp-3",
                                        isAmharic && "Amharic-font text-lg leading-relaxed"
                                    )}>
                                        {isAmharic ? service.descriptionAm : service.description}
                                    </p>

                                    <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                                        <span className={cn("font-mono text-[10px] text-emerald-600 font-black uppercase tracking-widest", isAmharic && "Amharic-font")}>
                                            {service.tag}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        )) : Array(6).fill(0).map((_, i) => (
                            <div key={i} className="sci-card h-[600px] bg-white animate-pulse rounded-[2.5rem]" />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Requisition Briefing Section ── */}
            <section className="py-32 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-50 blur-[100px] rounded-full translate-x-1/2 pointer-events-none" />
                
                <div className="compact-container relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="sci-card p-0 rounded-[3.5rem] overflow-hidden border border-emerald-100 shadow-[0_40px_100px_rgba(6,95,70,0.1)]"
                    >
                        <div className="lg:flex">
                            <div className="lg:w-1/2 p-12 md:p-20 flex flex-col justify-center bg-white">
                                <div className="badge-green mb-10 w-fit">
                                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                                    <span className={cn('font-mono uppercase tracking-widest text-[10px]', isAmharic && 'Amharic-font text-[11px]')}>
                                        {isAmharic ? 'የጥያቄ ፕሮቶኮል' : 'Technical Inquiry'}
                                    </span>
                                </div>

                                <h2 className={cn(
                                    "font-black text-slate-900 leading-[0.9] mb-10",
                                    isAmharic ? "Amharic-font text-4xl md:text-6xl" : "text-5xl md:text-7xl lg:text-8xl tracking-tighter"
                                )}>
                                    {isAmharic ? "የቴክኒክ ጥያቄ" : "Technical Inquiry"} <br /><span className="text-emerald-700">{isAmharic ? "ያቅርቡ" : "Submission"}</span>
                                </h2>
                                <p className={cn("text-lg text-slate-500 font-medium leading-relaxed mb-12 max-w-lg", isAmharic && "Amharic-font text-xl")}>
                                    {t('pages.services.form_desc')}
                                </p>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                    <div className="flex items-center gap-5 group">
                                        <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-md">
                                            <Shield className="h-5 w-5" />
                                        </div>
                                        <span className={cn("font-mono text-[10px] text-slate-800 font-black uppercase tracking-widest", isAmharic && "Amharic-font")}>
                                            {isAmharic ? 'ደህንነቱ የተጠበቀ' : 'SECURE CHANNEL'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-5 group">
                                        <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-md">
                                            <Database className="h-5 w-5" />
                                        </div>
                                        <span className={cn("font-mono text-[10px] text-slate-800 font-black uppercase tracking-widest", isAmharic && "Amharic-font")}>
                                            {isAmharic ? 'መረጃ ጥበቃ' : 'DATA PROTECTION'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:w-1/2 p-12 md:p-20 bg-slate-50/50 border-l border-slate-100">
                                <form className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <input type="text" className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-[14px] font-bold focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-50 transition-all shadow-sm" placeholder={isAmharic ? "የተቋም ስም" : "Institutional Name"} />
                                        </div>
                                        <div className="space-y-2">
                                            <input type="text" className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-[14px] font-bold focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-50 transition-all shadow-sm" placeholder={isAmharic ? "የስራ መደብ" : "Job Title / Rank"} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="relative">
                                            {isReady ? (
                                                <select className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-[14px] font-bold focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-50 transition-all appearance-none cursor-pointer shadow-sm">
                                                    {content.items.map(item => (
                                                        <option key={item.id} value={item.id}>
                                                            {isAmharic ? item.titleAm : item.title}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <div className="h-14 w-full bg-white border border-slate-200 animate-pulse rounded-2xl" />
                                            )}
                                            <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none rotate-90" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <textarea rows={4} className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-[14px] font-medium focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-50 transition-all resize-none shadow-sm" placeholder={isAmharic ? "ቴክኒካዊ ፍላጎትዎን እዚህ ይግለጹ..." : "Summarize technical requirements..."} />
                                    </div>
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.02, y: -2 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full btn-primary justify-center py-5 text-[14px] shadow-xl"
                                    >
                                        <span>{t('pages.services.send_requisition', 'Send Inquiry Protocol')}</span>
                                        <Send className="h-5 w-5" />
                                    </motion.button>
                                </form>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Services;
