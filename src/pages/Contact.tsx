import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageSquare, Globe2, ShieldCheck, FlaskConical, Shield, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import { contactService, type ContactContent } from '../services/contactService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

import { ContactSkeleton } from '../components/common/Skeleton';

const Contact = () => {
    const { i18n } = useTranslation();
    const [content, setContent] = useState<ContactContent | null>(null);

    useEffect(() => {
        const fetchContent = async () => {
            const data = await contactService.getContactContent();
            setContent(data);
        };
        fetchContent();
        window.scrollTo(0, 0);
    }, []);

    const isReady = !!content;
    const isAmharic = i18n.language === 'am';

    return (
        <div className="bg-white min-h-screen">
            
            {/* ── Header Section ── */}
            <section className="relative pt-24 pb-28 lg:pt-32 lg:pb-36 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/50 to-white" />
                <div className="absolute inset-0 dot-grid opacity-50 z-0 pointer-events-none" />
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/5 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
                
                <div className="compact-container relative z-10">
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-4xl"
                    >
                        <div className="badge-green mb-8">
                            <Sparkles className="h-3 w-3 text-emerald-600" />
                            <span className={cn('font-mono uppercase tracking-[0.2em] text-[10px]', isAmharic && 'Amharic-font text-[11px]')}>
                                {isAmharic ? 'የመገናኛ መስመሮች' : 'Direct Communication Channels'}
                            </span>
                        </div>

                        <h1 className={cn(
                            "font-black text-slate-900 leading-[0.9] mb-10",
                            isAmharic ? "Amharic-font text-4xl md:text-6xl lg:text-7xl" : "text-5xl md:text-7xl lg:text-8xl tracking-tighter"
                        )}>
                            {isReady ? (isAmharic ? content.header.titleAm : content.header.title) : "Contact Us"}
                        </h1>
                        <p className={cn(
                            "text-xl md:text-2xl text-slate-600 font-medium leading-relaxed max-w-xl border-l-4 border-emerald-600 pl-10",
                            isAmharic && "Amharic-font"
                        )}>
                            {isReady ? (isAmharic ? content.header.subtitleAm : content.header.subtitle) : "Connecting industrial research with stakeholder needs."}
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="py-24 relative z-10 bg-slate-50/50">
                <div className="compact-container">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">
                        {isReady ? (
                            <>
                                {/* Left Side: Channels */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className="space-y-12"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {[
                                            { icon: <MapPin />, title: isAmharic ? content.details.hq.titleAm : content.details.hq.title, desc: isAmharic ? content.details.hq.valueAm : content.details.hq.value, color: "text-emerald-700 bg-emerald-50" },
                                            { icon: <Phone />, title: isAmharic ? content.details.hotline.titleAm : content.details.hotline.title, desc: content.details.hotline.value, color: "text-amber-700 bg-amber-50" },
                                            { icon: <Mail />, title: isAmharic ? content.details.email.titleAm : content.details.email.title, desc: content.details.email.value, color: "text-teal-700 bg-teal-50" },
                                            { icon: <Globe2 />, title: isAmharic ? content.details.digital.titleAm : content.details.digital.title, desc: content.details.digital.value, color: "text-cyan-700 bg-cyan-50" }
                                        ].map((info, idx) => (
                                            <motion.div
                                                key={idx}
                                                whileHover={{ y: -5 }}
                                                className="sci-card p-8 flex flex-col group bg-white border-emerald-50 hover:border-emerald-200 transition-all duration-500 shadow-sm hover:shadow-xl"
                                            >
                                                <div className={cn(
                                                    "h-12 w-12 rounded-xl flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 shadow-sm",
                                                    info.color
                                                )}>
                                                    {info.icon}
                                                </div>
                                                <h3 className={cn("font-mono text-[9px] text-slate-400 uppercase tracking-widest mb-2 font-black", isAmharic && "Amharic-font text-[11px]")}>
                                                    {info.title}
                                                </h3>
                                                <p className={cn("text-lg font-black text-slate-900 tracking-tight leading-tight", isAmharic && "Amharic-font text-lg")}>
                                                    {info.desc}
                                                </p>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Direct Access Banner */}
                                    <div className="sci-card p-10 overflow-hidden group shadow-2xl relative bg-gradient-to-br from-emerald-800 to-teal-700 border-none">
                                        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
                                        
                                        <div className="relative z-10">
                                            <div className="h-16 w-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-10 shadow-xl border border-white/20">
                                                <Shield className="h-8 w-8 text-white" />
                                            </div>
                                            <h3 className={cn(
                                                "text-3xl font-black text-white mb-6 tracking-tight leading-none",
                                                isAmharic && "Amharic-font"
                                            )}>
                                                {isAmharic ? content.directAccess.titleAm : content.directAccess.title}
                                            </h3>
                                            <p className={cn(
                                                "text-sm text-white/70 font-medium mb-12 leading-relaxed max-w-sm",
                                                isAmharic && "Amharic-font"
                                            )}>
                                                {isAmharic ? content.directAccess.descAm : content.directAccess.desc}
                                            </p>
                                            <motion.button 
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                className={cn(
                                                    "px-10 py-4 bg-white text-emerald-900 rounded-xl font-bold text-[11px] tracking-widest uppercase hover:bg-emerald-50 transition-all shadow-xl",
                                                    isAmharic && "Amharic-font"
                                                )}
                                            >
                                                {isAmharic ? content.directAccess.ctaAm : content.directAccess.cta}
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Right Side: Contact Form */}
                                <motion.div
                                    initial={{ opacity: 0, x: 40 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    className="sci-card p-10 lg:p-14 bg-white border-emerald-100 shadow-[0_40px_100px_rgba(6,95,70,0.1)] relative"
                                >
                                    <div className="relative z-10 text-slate-900">
                                        <header className="flex items-center gap-6 mb-12 px-5 py-3 bg-emerald-50 border border-emerald-100 rounded-2xl self-start w-fit">
                                            <MessageSquare className="text-emerald-700 h-6 w-6" />
                                            <h2 className={cn("text-xl font-black tracking-tight uppercase text-emerald-900", isAmharic && "Amharic-font")}>
                                                {isAmharic ? content.form.titleAm : content.form.title}
                                            </h2>
                                        </header>

                                        <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-2">
                                                    <label className={cn("font-mono text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4", isAmharic && "Amharic-font")}>
                                                        {isAmharic ? content.form.labels.nameAm : content.form.labels.name}
                                                    </label>
                                                    <input type="text" className={cn("w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-4 focus:ring-emerald-50 focus:border-emerald-600 transition-all outline-none font-bold text-[14px] shadow-sm", isAmharic && "Amharic-font text-sm")} placeholder={isAmharic ? content.form.placeholders.nameAm : content.form.placeholders.name} />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className={cn("font-mono text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4", isAmharic && "Amharic-font")}>
                                                        {isAmharic ? content.form.labels.emailAm : content.form.labels.email}
                                                    </label>
                                                    <input type="email" className={cn("w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-4 focus:ring-emerald-50 focus:border-emerald-600 transition-all outline-none font-bold text-[14px] shadow-sm", isAmharic && "Amharic-font text-sm")} placeholder={isAmharic ? content.form.placeholders.emailAm : content.form.placeholders.email} />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className={cn("font-mono text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4", isAmharic && "Amharic-font")}>
                                                    {isAmharic ? content.form.labels.subjectAm : content.form.labels.subject}
                                                </label>
                                                <input type="text" className={cn("w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-4 focus:ring-emerald-50 focus:border-emerald-600 transition-all outline-none font-bold text-[14px] shadow-sm", isAmharic && "Amharic-font text-sm")} placeholder={isAmharic ? content.form.placeholders.subjectAm : content.form.placeholders.subject} />
                                            </div>
                                            <div className="space-y-2">
                                                <label className={cn("font-mono text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4", isAmharic && "Amharic-font")}>
                                                    {isAmharic ? content.form.labels.messageAm : content.form.labels.message}
                                                </label>
                                                <textarea rows={5} className={cn("w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:ring-4 focus:ring-emerald-50 focus:border-emerald-600 transition-all outline-none font-medium text-lg resize-none shadow-sm", isAmharic && "Amharic-font text-sm")} placeholder={isAmharic ? content.form.placeholders.messageAm : content.form.placeholders.message}></textarea>
                                            </div>

                                            <motion.button
                                                whileHover={{ scale: 1.02, y: -2 }}
                                                whileTap={{ scale: 0.98 }}
                                                type="submit"
                                                className={cn(
                                                    "w-full btn-primary justify-center py-5 text-[14px] shadow-xl",
                                                    isAmharic && "Amharic-font"
                                                )}
                                            >
                                                {isAmharic ? content.form.labels.submitAm : content.form.labels.submit} 
                                                <Send className="h-5 w-5" />
                                            </motion.button>
                                        </form>

                                        <div className="mt-16 pt-10 border-t border-slate-100 flex flex-wrap items-center justify-between gap-8">
                                            <div className="flex items-center gap-3 text-emerald-700">
                                                <ShieldCheck className="h-5 w-5" />
                                                <span className="font-mono text-[9px] font-black tracking-widest uppercase">{isAmharic ? 'የተረጋገጠ ግኑኝነት' : 'Secure Protocol'}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-slate-400">
                                                <FlaskConical className="h-5 w-5" />
                                                <span className="font-mono text-[9px] font-black tracking-widest uppercase">{isAmharic ? 'የምርምር ማዕከል' : 'Research_Node'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </>
                        ) : (
                            <ContactSkeleton />
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
