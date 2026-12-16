import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/common/LocalizedLink';
import { useLocalizedNavigate } from '../lib/useLocalizedNavigate';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Settings,
    Zap,
    ShieldCheck,
    Microscope,
    Activity,
    ChevronRight,
    Rocket,
    Terminal,
    ArrowUpRight,
    FlaskConical
} from 'lucide-react';
import { serviceService, type ServiceItemWithMedia } from '../services/serviceService';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const ServiceDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useLocalizedNavigate();
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [item, setItem] = useState<ServiceItemWithMedia | null>(null);

    useEffect(() => {
        const fetchItem = async () => {
            if (id) {
                const found = await serviceService.getServiceById(id);
                if (found) {
                    setItem(found);
                } else {
                    navigate('/services');
                }
            }
        };
        fetchItem();
        window.scrollTo(0, 0);
    }, [id, navigate]);

    const getIcon = (tag: string) => {
        switch (tag) {
            case 'R&D': return <Microscope className="h-8 w-8" />;
            case 'Technical': return <Settings className="h-8 w-8" />;
            case 'Capacity': return <Zap className="h-8 w-8" />;
            case 'Support': return <ShieldCheck className="h-8 w-8" />;
            default: return <Activity className="h-8 w-8" />;
        }
    };

    if (!item) return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="h-12 w-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-white selection:bg-amber-500 selection:text-white">
            
            {/* ── Cinematic Hero Header ── */}
            <div className="relative h-[80vh] bg-emerald-950 overflow-hidden">
                {item.imageUrl ? (
                    <motion.img
                        initial={{ scale: 1.15, opacity: 0 }}
                        animate={{ scale: 1, opacity: 0.45 }}
                        transition={{ duration: 2.5, ease: 'easeOut' }}
                        src={item.imageUrl}
                        alt={item.title}
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-emerald-500/5">
                        <FlaskConical className="w-[50vw] h-[50vw] animate-pulse" />
                    </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 via-transparent to-transparent" />
                <div className="absolute inset-0 dot-grid opacity-20" />
                
                <div className="absolute inset-0 flex flex-col justify-end pb-32">
                    <div className="compact-container relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <button
                                onClick={() => navigate(-1)}
                                className="inline-flex items-center text-amber-500 font-mono text-xs uppercase tracking-[0.5em] mb-12 hover:text-white transition-all group cursor-pointer"
                            >
                                <ArrowLeft className="mr-4 h-4 w-4 group-hover:-translate-x-3 transition-transform" />
                                {isAmharic ? "ወደ ኋላ ተመለስ" : "BACK TO SERVICES"}
                            </button>

                            <div className="flex flex-wrap items-center gap-6 mb-12">
                                <motion.span 
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="inline-block px-6 py-2 bg-emerald-600 text-white font-mono text-xs font-black uppercase tracking-widest rounded-full shadow-lg"
                                >
                                    {item.category}
                                </motion.span>
                            </div>

                            <h1 className={cn(
                                "font-black text-white leading-[0.8] max-w-6xl mb-12",
                                isAmharic ? "Amharic-font text-4xl md:text-7xl lg:text-8xl" : "text-5xl md:text-8xl lg:text-9xl tracking-tighter uppercase italic"
                            )}>
                                {isAmharic ? (item.titleAm || item.title) : item.title}
                            </h1>

                            <div className="flex flex-wrap items-center gap-16">
                                <div className="flex items-center gap-8">
                                    <div className="h-20 w-20 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center text-amber-500 shadow-2xl">
                                        {getIcon(item.tag)}
                                    </div>
                                    <div>
                                        <div className="text-lg font-black text-white uppercase tracking-tighter italic">{item.tag}</div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>

                <div className="absolute right-12 bottom-0 h-32 w-px bg-gradient-to-t from-white/40 to-transparent hidden lg:block" />
            </div>

            {/* ── Main Intel Briefing ── */}
            <div className="compact-container py-32 lg:py-48 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
                    
                    {/* Left Column: Narrative & Detailed Brief */}
                    <div className="lg:col-span-8">
                        <header className="mb-24">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="badge-green mb-10"
                            >
                                <span className="font-mono text-xs text-emerald-700 uppercase tracking-[0.4em] font-black">{isAmharic ? 'የአገልግሎት ዝርዝር' : 'SERVICE_DETAILS'}</span>
                            </motion.div>
                            
                            <h2 className={cn(
                                "font-black text-slate-900 mb-16 italic",
                                isAmharic ? "Amharic-font text-3xl md:text-5xl" : "text-4xl lg:text-6xl uppercase tracking-tighter"
                            )}>
                                {isAmharic ? 'የስትራቴጂክ ዕቅድ ማጠቃለያ' : 'Technical Abstract'}
                            </h2>
                            <p className={cn(
                                "text-2xl lg:text-4xl font-bold text-slate-900 leading-tight italic border-l-[12px] border-emerald-700 pl-12 lg:pl-16 py-6 mb-24 max-w-4xl",
                                isAmharic ? "Amharic-font" : ""
                            )}>
                                "{isAmharic ? (item.descriptionAm || item.description) : item.description}"
                            </p>

                            <div className="sci-card p-10 md:p-16 lg:p-20 bg-white border-emerald-50 shadow-xl overflow-hidden group">
                                <div className="absolute top-0 right-0 p-12 text-emerald-700/5 group-hover:text-emerald-700/10 transition-all duration-1000 pointer-events-none transform group-hover:scale-110">
                                    <FlaskConical className="h-64 w-64" />
                                </div>
                                <div className="relative z-10">
                                    <div className="font-mono text-xs text-emerald-700 uppercase tracking-[0.5em] mb-12 flex items-center font-black">
                                        <FlaskConical className="h-6 w-6 mr-6 text-emerald-700" /> {isAmharic ? 'ቴክኒካዊ መግለጫ' : 'TECHNICAL DESCRIPTION'}
                                    </div>
                                    <div className={cn(
                                        "text-slate-700 leading-relaxed font-medium text-xl whitespace-pre-line border-t border-slate-50 pt-12",
                                        isAmharic ? "Amharic-font" : ""
                                    )}>
                                        {isAmharic ? (item.detailsAm || item.details) : item.details}
                                    </div>
                                </div>
                            </div>
                        </header>

                        {/* Deployment Workflow Section */}
                        <div className="mt-40 mb-24">
                            <h3 className={cn("text-xs font-mono font-black uppercase text-slate-500 tracking-[0.5em] mb-16 flex items-center", isAmharic && "Amharic-font")}>
                                <div className="h-px w-12 bg-slate-100 mr-6" /> {isAmharic ? 'የኦፕሬሽን ሂደት' : 'Deployment Lifecycle'}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                                {[
                                    { step: '01', title: isAmharic ? 'ትንተና' : 'Analysis', desc: isAmharic ? 'የፍላጎት ዳሰሳ እና የቴክኒክ መስፈርቶችን መለየት።' : 'Institutional requirement gathering and technical mapping.' },
                                    { step: '02', title: isAmharic ? 'ተከላ' : 'Deployment', desc: isAmharic ? 'የተቀመጡ መፍትሄዎችን በተግባር ላይ ማዋል እና መሞከር።' : 'Field execution and systemic integration of core protocols.' },
                                    { step: '03', title: isAmharic ? 'ቁጥጥር' : 'Optimization', desc: isAmharic ? 'የአገልግሎት ጥራትን ማረጋገጥ እና ቀጣይነት ያለው ድጋፍ መስጠት።' : 'Performance auditing and continuous infrastructure refinement.' }
                                ].map((item, i) => (
                                    <div key={i} className="relative group">
                                        <div className="text-7xl font-black text-slate-50 group-hover:text-emerald-500/10 transition-all duration-700 absolute -top-8 -left-4 pointer-events-none italic select-none">{item.step}</div>
                                        <div className="relative z-10 pt-4">
                                            <h4 className={cn("text-lg font-black text-slate-900 uppercase tracking-widest mb-4 group-hover:text-emerald-700 transition-colors", isAmharic && "Amharic-font")}>{item.title}</h4>
                                            <p className={cn("text-sm text-slate-500 font-bold leading-relaxed", isAmharic && "Amharic-font")}>{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Sticky Action Panel */}
                    <div className="lg:col-span-4 lg:sticky lg:top-32">
                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="sci-card p-10 lg:p-12 bg-emerald-950 border-emerald-800 overflow-hidden group shadow-2xl relative"
                        >
                            <div className="absolute inset-0 dot-grid opacity-10 pointer-events-none" />
                            <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/10 blur-[120px] rounded-full" />

                            <div className="relative z-10">
                                <div className="h-20 w-20 bg-amber-500 rounded-3xl flex items-center justify-center mb-12 shadow-2xl transform group-hover:rotate-12 transition-transform duration-700">
                                    <Rocket className="h-10 w-10 text-emerald-950" />
                                </div>
                                <h3 className={cn(
                                    "text-4xl font-black text-white mb-8 leading-[0.9] italic",
                                    isAmharic ? "Amharic-font" : "uppercase tracking-tighter"
                                )}>
                                    {isAmharic ? 'አገልግሎቱን' : 'Inquire'} <span className="text-amber-500">{isAmharic ? 'ይጠይቁ' : 'Now'}</span>
                                </h3>
                                <p className={cn(
                                    "text-[15px] text-emerald-200/50 font-bold mb-12 leading-relaxed italic",
                                    isAmharic && "Amharic-font"
                                )}>
                                    {isAmharic ? 'ተጨማሪ መረጃ ለማግኘት እና የአገልግሎት ጥያቄ ለማቅረብ የግንኙነት ክፍላችንን ያነጋግሩ።' : 'Initiate formal requisition for this industrial capability. Our technical consultants are standing by via secure institutional channels.'}
                                </p>

                                <div className="space-y-4 mb-16">
                                    {[
                                        { label: isAmharic ? 'አይዲ' : 'System_ID', value: item.id.toUpperCase() },
                                        { label: isAmharic ? 'ዘርፍ' : 'Category', value: item.category.toUpperCase() },
                                        { label: isAmharic ? 'ተቋም' : 'Center', value: 'CCIIRDC' },
                                    ].map((stat, i) => (
                                        <div key={i} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0">
                                            <span className="font-mono text-xs text-white/30 uppercase tracking-widest font-black">{stat.label}</span>
                                            <span className="text-xs font-black text-white uppercase tracking-widest font-mono italic">{stat.value}</span>
                                        </div>
                                    ))}
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.03, backgroundColor: '#059669' }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => navigate('/contact')}
                                    className="w-full bg-white text-emerald-950 py-6 rounded-2xl font-black uppercase text-xs tracking-[0.4em] flex items-center justify-center group shadow-2xl transition-all"
                                >
                                    <span>{t('pages.services.initiate_contact', 'REQUISITION_NOW')}</span>
                                    <ChevronRight className="ml-4 h-5 w-5 group-hover:translate-x-4 transition-transform" />
                                </motion.button>
                            </div>
                        </motion.div>

                        <div className="mt-12 p-10 sci-card bg-white border-emerald-50 shadow-lg group">
                           <div className="flex items-center gap-6 mb-8">
                               <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700">
                                    <Terminal className="h-5 w-5" />
                               </div>
                               <span className="font-mono text-xs font-black uppercase tracking-[0.3em] text-emerald-800">{isAmharic ? 'የስርዓት ሁኔታ' : 'System Status'}</span>
                           </div>
                           <div className="space-y-4 font-mono text-xs text-slate-500 group-hover:text-slate-600 transition-colors uppercase italic font-bold">
                               <p className="flex justify-between"><span>{isAmharic ? 'የኢንክሪፕሽን ሁነታ' : 'Encryption Mode'}</span> <span className="text-emerald-700">Active</span></p>
                               <p className="flex justify-between"><span>{isAmharic ? 'የፕሮቶኮል ሁኔታ' : 'Protocol Status'}</span> <span className="text-emerald-700">Online</span></p>
                           </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Return Transition Path ── */}
            <div className="bg-slate-50/50 py-32 lg:py-40 border-t border-slate-100 flex items-center justify-center">
                <div className="compact-container text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <Link
                            to="/services"
                            className="inline-flex items-center gap-8 px-12 lg:px-16 py-6 lg:py-8 rounded-3xl bg-white border border-emerald-50 hover:border-emerald-600 hover:shadow-2xl transition-all group sci-card shadow-xl"
                        >
                            <div className="h-14 w-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-700">
                                <Settings className="h-7 w-7 group-hover:rotate-180 transition-all duration-1000" />
                            </div>
                            <span className={cn("text-xl font-black uppercase tracking-[0.2em] italic text-slate-900 group-hover:text-emerald-700 transition-colors", isAmharic && "Amharic-font")}>{isAmharic ? 'ወደ አገልግሎቶች ተመለስ' : 'Return to Services'}</span>
                            <ArrowUpRight className="h-8 w-8 text-slate-200 group-hover:text-amber-500 group-hover:translate-x-2 group-hover:-translate-y-2 transition-all" />
                        </Link>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default ServiceDetail;
