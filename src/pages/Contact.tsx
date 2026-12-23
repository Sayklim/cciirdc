import { pickLang } from '../lib/utils';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, MessageSquare, Globe2, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import { contactService, type ContactContent } from '../services/contactService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

import { Skeleton, LoadingRegion } from '../components/ui/Skeleton';
import MessageForm from '../components/forms/MessageForm';

const Contact = () => {
    const { t, i18n } = useTranslation();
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
            
            {/* ── Header ── */}
            <section className="bg-emerald-50/60 pb-10 pt-28 lg:pb-14 lg:pt-36">
                <div className="compact-container">
                    <h1 className={cn(
                        'mb-4 max-w-4xl font-bold leading-tight text-slate-900',
                        isAmharic ? 'Amharic-font text-3xl md:text-4xl lg:text-5xl' : 'text-4xl md:text-5xl tracking-tight'
                    )}>
                        {isReady ? pickLang(isAmharic, content.header.titleAm, content.header.title) : t('nav.contact')}
                    </h1>
                    <p className={cn('min-h-[3.75rem] max-w-2xl text-lg leading-relaxed text-slate-700', isAmharic && 'Amharic-font')}>
                        {isReady ? pickLang(isAmharic, content.header.subtitleAm, content.header.subtitle) : '\u00a0'}
                    </p>
                </div>
            </section>

            <section className="py-12 lg:py-16 relative z-10 bg-slate-50/50">
                <div className="compact-container">
                    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-10 lg:gap-24 items-start">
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
                                            { icon: <MapPin />, title: pickLang(isAmharic, content.details.hq.titleAm, content.details.hq.title), desc: pickLang(isAmharic, content.details.hq.valueAm, content.details.hq.value), color: "text-emerald-700 bg-emerald-50" },
                                            { icon: <Phone />, title: pickLang(isAmharic, content.details.hotline.titleAm, content.details.hotline.title), desc: content.details.hotline.value, color: "text-amber-700 bg-amber-50" },
                                            { icon: <Mail />, title: pickLang(isAmharic, content.details.email.titleAm, content.details.email.title), desc: content.details.email.value, color: "text-teal-700 bg-teal-50" },
                                            { icon: <Globe2 />, title: pickLang(isAmharic, content.details.digital.titleAm, content.details.digital.title), desc: content.details.digital.value, color: "text-cyan-700 bg-cyan-50" }
                                        ].map((info, idx) => (
                                            <div
                                                key={idx}
                                                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6"
                                            >
                                                <div className={cn(
                                                    "h-12 w-12 rounded-xl flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 shadow-sm",
                                                    info.color
                                                )}>
                                                    {info.icon}
                                                </div>
                                                <h2 className={cn("font-mono text-xs text-slate-600 mb-2 font-bold", isAmharic && "Amharic-font text-xs")}>
                                                    {info.title}
                                                </h2>
                                                <p className={cn("text-lg font-bold text-slate-900 tracking-tight leading-tight", isAmharic && "Amharic-font text-lg")}>
                                                    {info.desc}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    {(content.hours || content.hoursAm || content.mapUrl) && (
                                        <div className="rounded-2xl border border-slate-200 bg-white p-6">
                                            {(content.hours || content.hoursAm) && (
                                                <>
                                                    <h2 className={cn('mb-2 text-sm font-bold text-slate-700', isAmharic && 'Amharic-font')}>{t('contactPage.hours')}</h2>
                                                    <p className={cn('whitespace-pre-line text-base text-slate-900', isAmharic && 'Amharic-font')}>
                                                        {pickLang(isAmharic, content.hoursAm ?? '', content.hours ?? '')}
                                                    </p>
                                                </>
                                            )}
                                            {content.mapUrl && /^https?:\/\//i.test(content.mapUrl) && (
                                                <a
                                                    href={content.mapUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={cn('mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-800 underline', isAmharic && 'Amharic-font')}
                                                >
                                                    <MapPin className="h-4 w-4" aria-hidden="true" />
                                                    {t('contactPage.map')}
                                                </a>
                                            )}
                                        </div>
                                    )}

                                    {/* Direct Access Banner */}
                                    <div className="sci-card p-6 sm:p-10 overflow-hidden group shadow-2xl relative bg-gradient-to-br from-emerald-800 to-teal-700 border-none">
                                        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
                                        
                                        <div className="relative z-10">
                                            <div className="h-16 w-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-10 shadow-xl border border-white/20">
                                                <Shield className="h-8 w-8 text-white" />
                                            </div>
                                            <h3 className={cn(
                                                "text-3xl font-bold text-white mb-6 tracking-tight leading-none",
                                                isAmharic && "Amharic-font"
                                            )}>
                                                {pickLang(isAmharic, content.directAccess.titleAm, content.directAccess.title)}
                                            </h3>
                                            <p className={cn(
                                                "text-sm text-white/70 font-medium mb-12 leading-relaxed max-w-sm",
                                                isAmharic && "Amharic-font"
                                            )}>
                                                {pickLang(isAmharic, content.directAccess.descAm, content.directAccess.desc)}
                                            </p>
                                            <a
                                                href={content.details.email.value.includes('@') ? `mailto:${content.details.email.value}` : '#contact-form'}
                                                className={cn(
                                                    "inline-flex min-h-11 items-center px-10 py-4 bg-white text-emerald-900 rounded-xl font-bold text-xs hover:bg-emerald-50 transition-all shadow-xl",
                                                    isAmharic && "Amharic-font"
                                                )}
                                            >
                                                {pickLang(isAmharic, content.directAccess.ctaAm, content.directAccess.cta)}
                                            </a>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Right Side: Contact Form */}
                                <motion.div
                                    id="contact-form"
                                    initial={{ opacity: 0, x: 40 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    className="sci-card p-6 sm:p-10 lg:p-14 bg-white border-emerald-100 shadow-[0_40px_100px_rgba(6,95,70,0.1)] relative"
                                >
                                    <div className="relative z-10 text-slate-900">
                                        <header className="flex items-center gap-6 mb-12 px-5 py-3 bg-emerald-50 border border-emerald-100 rounded-2xl self-start w-fit">
                                            <MessageSquare className="text-emerald-700 h-6 w-6" />
                                            <h2 className={cn("text-xl font-bold tracking-tight text-emerald-900", isAmharic && "Amharic-font")}>
                                                {pickLang(isAmharic, content.form.titleAm, content.form.title)}
                                            </h2>
                                        </header>

                                        <MessageForm
                                            kind="contact"
                                            withSubject
                                            labels={{
                                                name: pickLang(isAmharic, content.form.labels.nameAm, content.form.labels.name),
                                                email: pickLang(isAmharic, content.form.labels.emailAm, content.form.labels.email),
                                                subject: pickLang(isAmharic, content.form.labels.subjectAm, content.form.labels.subject),
                                                message: pickLang(isAmharic, content.form.labels.messageAm, content.form.labels.message),
                                                submit: pickLang(isAmharic, content.form.labels.submitAm, content.form.labels.submit),
                                            }}
                                        />

                                    </div>
                                </motion.div>
                            </>
                        ) : (
                            <div className="min-h-[720px] lg:col-span-2"><LoadingRegion label={t('ui.loading')}><Skeleton className="h-96 w-full rounded-2xl" /></LoadingRegion></div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
