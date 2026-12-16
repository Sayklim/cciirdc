import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, ArrowUpRight } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { footerService, type FooterContent } from '../services/footerService';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Footer = () => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [content, setContent] = useState<FooterContent | null>(null);

    useEffect(() => {
        footerService.getFooterContent().then(setContent);
    }, []);

    const description = content ? (pickLang(isAmharic, content.descriptionAm, content.description)) : t('footer.desc');
    const phone = content?.phone || '+251 11-XXX-XXXX';
    const email = content?.email || 'info@cciirdc.gov.et';
    const locationText = content ? (pickLang(isAmharic, content.locationAm, content.location)) : t('footer.location');
    const locationSub = content ? (pickLang(isAmharic, content.locationSubAm, content.locationSub)) : t('footer.location_sub');
    const rights = content ? (pickLang(isAmharic, content.rightsAm, content.rights)) : t('footer.rights');

    const socialLinks = [
        { Icon: Facebook,  url: content?.facebook  || '#', label: 'Facebook' },
        { Icon: Twitter,   url: content?.twitter   || '#', label: 'Twitter / X' },
        { Icon: Linkedin,  url: content?.linkedin  || '#', label: 'LinkedIn' },
    ];

    const footerPillars = content?.footerPillars || [
        { en: 'Chemical Research',       am: 'የኬሚካል ምርምር' },
        { en: 'Construction Inputs',     am: 'የኮንስትራክሽን ግብዓቶች' },
        { en: 'Material Science',        am: 'የማቴሪያል ሳይንስ' },
        { en: 'Quality Standards',       am: 'የጥራት ደረጃዎች' },
    ];

    return (
        <footer className="relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #0A2A1E 0%, #0F172A 60%, #0A2A1E 100%)' }}>
            {/* Background decorations */}
            <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
            <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-emerald-700/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-teal-700/10 rounded-full blur-[120px] pointer-events-none" />

            {/* Top accent line */}
            <div className="h-[3px] w-full" style={{ background: 'linear-gradient(90deg, #065F46, #059669, #0891B2, #D97706, #065F46)' }} />

            <div className="compact-container relative z-10 pt-16 pb-10 lg:pt-20 lg:pb-12">

                {/* Main grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-16 mb-14">

                    {/* ── Brand Column ── */}
                    <div className="lg:col-span-4 space-y-8">
                        <div className="flex items-start gap-4">
                            <div className="h-14 w-14 bg-white/10 rounded-2xl flex items-center justify-center p-2 border border-white/10 shrink-0">
                                <img loading="lazy" decoding="async" src="/logo.png" alt="CCIIRDC" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <h2 className={cn(
                                    'text-white font-black text-xl leading-tight',
                                    isAmharic ? 'Amharic-font text-lg' : 'tracking-tight'
                                )}>
                                {isAmharic ? (content?.companyNameAm || 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች') : (content?.companyName || 'CCIIRDC')}
                            </h2>
                            <p className={cn(
                                'text-emerald-400 text-xs mt-1 font-semibold',
                                isAmharic ? 'Amharic-font text-[13px] leading-[1.3]' : 'uppercase tracking-widest'
                            )}>
                                {isAmharic ? (content?.taglineAm || 'ኢንዱስትሪ ምርምርና ልማት ማዕከል') : (content?.tagline || 'Research & Development Center')}
                            </p>
                                <p className="text-xs text-white/30 mt-0.5 uppercase tracking-widest font-mono">
                                    {isAmharic ? (content?.parentOrgAm || 'የኢንዱስትሪ ሚኒስቴር') : (content?.parentOrg || 'Ministry of Industry')} • {isAmharic ? (content?.countryAm || 'ኢትዮጵያ') : (content?.country || 'Ethiopia')}
                                </p>
                            </div>
                        </div>

                        <p className={cn(
                            'text-slate-300 text-[15px] leading-relaxed border-l-2 border-emerald-700/50 pl-5',
                            isAmharic && 'Amharic-font text-[16px] leading-[1.65]'
                        )}>
                            {description}
                        </p>

                        {/* Pillars */}
                        <div className="flex flex-wrap gap-2">
                            {footerPillars.map((p, i) => (
                                <span
                                    key={i}
                                    className={cn(
                                        'px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/50 text-xs',
                                        isAmharic ? 'Amharic-font text-[12px]' : 'font-mono uppercase tracking-wide'
                                    )}
                                >
                                    {isAmharic ? p.am : p.en}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* ── Social & External Grid ── */}
                    <div className="lg:col-span-4 grid grid-cols-2 gap-8 lg:gap-12">
                        <div>
                            <h3 className={cn(
                                'text-[12px] text-emerald-400 uppercase tracking-[0.15em] font-bold mb-8 font-mono',
                                isAmharic && 'Amharic-font text-[14px] tracking-normal leading-[1.4]'
                            )}>
                                {isAmharic ? 'ማህበራዊ ሚዲያ' : 'Social Media'}
                            </h3>
                            <ul className="space-y-4">
                                {socialLinks.map(({ Icon, url, label }, i) => (
                                    <li key={i}>
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cn(
                                                'group flex items-center gap-3 text-slate-400 hover:text-white transition-colors text-[14px] font-medium',
                                                isAmharic && 'Amharic-font'
                                            )}
                                        >
                                            <div className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-emerald-500/50 group-hover:bg-emerald-500/10 transition-all">
                                                <Icon className="h-3.5 w-3.5 text-emerald-500/70 group-hover:text-emerald-400" />
                                            </div>
                                            {label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className={cn(
                                'text-[12px] text-amber-400 uppercase tracking-[0.15em] font-bold mb-8 font-mono',
                                isAmharic && 'Amharic-font text-[14px] tracking-normal leading-[1.4]'
                            )}>
                                {content ? (pickLang(isAmharic, content.externalLinksHeadAm, content.externalLinksHead)) : (isAmharic ? 'ውጫዊ አገናኞች' : 'External Links')}
                            </h3>
                            <ul className="space-y-4">
                                {(content?.externalLinks || []).map((link, i: number) => (
                                    <li key={`ext-${i}`}>
                                        <a
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cn(
                                                'group flex items-center gap-3 text-slate-400 hover:text-white transition-colors text-[14px] font-medium',
                                                isAmharic && 'Amharic-font'
                                            )}
                                        >
                                            <div className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-amber-500/50 group-hover:bg-amber-500/10 transition-all">
                                                <ArrowUpRight className="h-3.5 w-3.5 text-amber-500/70 group-hover:text-amber-400" />
                                            </div>
                                            {pickLang(isAmharic, link.titleAm, link.title)}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* ── Contact ── */}
                    <div className="lg:col-span-4">
                        <h3 className={cn(
                            'text-[12px] text-teal-400 uppercase tracking-[0.15em] font-bold mb-8 font-mono',
                            isAmharic && 'Amharic-font text-[14px] tracking-normal leading-[1.4]'
                        )}>
                            {t('footer.contact_head')}
                        </h3>
                        <div className="space-y-5">
                            <div className="flex items-start gap-4">
                                <div className="h-9 w-9 rounded-xl bg-emerald-900/40 border border-emerald-800/50 flex items-center justify-center shrink-0 mt-0.5">
                                    <MapPin className="h-4 w-4 text-emerald-400" />
                                </div>
                                <div>
                                    <p className={cn('text-white text-[14px] font-semibold', isAmharic && 'Amharic-font text-[15px]')}>{locationText}</p>
                                    <p className="text-slate-400 text-xs mt-1 uppercase tracking-widest font-semibold">{locationSub}</p>
                                </div>
                            </div>

                            <a href={`tel:${phone}`} className="flex items-center gap-4 group">
                                <div className="h-9 w-9 rounded-xl bg-emerald-900/40 border border-emerald-800/50 flex items-center justify-center shrink-0 group-hover:border-emerald-600/60 transition-colors">
                                    <Phone className="h-4 w-4 text-emerald-400" />
                                </div>
                                <span className="text-white text-[14px] font-medium tabular-nums group-hover:text-emerald-300 transition-colors">{phone}</span>
                            </a>

                            <a href={`mailto:${email}`} className="flex items-center gap-4 group">
                                <div className="h-9 w-9 rounded-xl bg-emerald-900/40 border border-emerald-800/50 flex items-center justify-center shrink-0 group-hover:border-emerald-600/60 transition-colors">
                                    <Mail className="h-4 w-4 text-emerald-400" />
                                </div>
                                <span className="text-white text-[14px] font-medium group-hover:text-emerald-300 transition-colors">{email}</span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

                {/* Bottom bar */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className={cn(
                        'text-slate-500 text-[13px] text-center md:text-left',
                        isAmharic && 'Amharic-font'
                    )}>
                        &copy; {new Date().getFullYear()}{' '}
                        {isAmharic ? 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል' : 'CCIIRDC'}.{' '}
                        {rights}
                    </p>
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-600">
                        <span>developed by</span>
                        <a 
                            href="https://www.linkedin.com/in/milkyas-yosef-59343311b/" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-emerald-600 font-semibold hover:text-emerald-400 transition-colors"
                        >
                            Milkyas yosef
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
