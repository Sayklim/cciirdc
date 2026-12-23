import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, ArrowUpRight } from 'lucide-react';
import { Link } from './common/LocalizedLink';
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

    const colHead = cn('mb-4 text-sm font-bold text-white', isAmharic && 'Amharic-font');
    const linkClass = cn(
        'inline-flex min-h-11 items-center text-sm text-slate-300 transition-colors hover:text-white',
        isAmharic && 'Amharic-font'
    );

    const aboutLinks = [
        { name: t('nav.about'), path: '/about' },
        { name: t('nav.news'), path: '/news' },
        { name: t('nav.gallery'), path: '/gallery' },
    ];
    const serviceLinks = [
        { name: t('footer.all_services'), path: '/services' },
        { name: t('nav.request_service'), path: '/contact' },
        { name: t('search.title'), path: '/search' },
    ];
    const resourceLinks = [
        { name: t('nav.downloads'), path: '/downloads' },
        { name: t('openData.title'), path: '/open-data' },
    ];
    const externalLinks = content?.externalLinks || [];

    return (
        <footer className="bg-emerald-950 text-slate-300">
            <div className="h-[3px] w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-amber-600" />

            <div className="compact-container pt-14 pb-8 lg:pt-16">
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">

                    {/* ── About ── */}
                    <div>
                        <div className="mb-5 flex items-start gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 p-2">
                                <img loading="lazy" decoding="async" src="/logo-96.png" srcSet="/logo-96.png 1x, /logo-192.png 2x" width={48} height={48} alt="" className="h-full w-full object-contain" />
                            </div>
                            <div className="min-w-0">
                                <p className={cn('text-base font-bold leading-tight text-white', isAmharic && 'Amharic-font')}>
                                    {isAmharic ? (content?.companyNameAm || 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች') : (content?.companyName || 'CCIIRDC')}
                                </p>
                                <p className={cn('mt-1 text-sm text-emerald-300', isAmharic && 'Amharic-font')}>
                                    {isAmharic ? (content?.taglineAm || 'ኢንዱስትሪ ምርምርና ልማት ማዕከል') : (content?.tagline || 'Research & Development Center')}
                                </p>
                                <p className={cn('mt-0.5 text-sm text-slate-400', isAmharic && 'Amharic-font')}>
                                    {isAmharic ? (content?.parentOrgAm || 'የኢንዱስትሪ ሚኒስቴር') : (content?.parentOrg || 'Ministry of Industry')} • {isAmharic ? (content?.countryAm || 'ኢትዮጵያ') : (content?.country || 'Ethiopia')}
                                </p>
                            </div>
                        </div>
                        <p className={cn('mb-4 text-sm leading-relaxed text-slate-300', isAmharic && 'Amharic-font leading-[1.7]')}>
                            {description}
                        </p>
                        <h2 className={colHead}>{t('footer.col_about')}</h2>
                        <ul>
                            {aboutLinks.map((l) => (
                                <li key={l.path}><Link to={l.path} className={linkClass}>{l.name}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {/* ── Services ── */}
                    <div>
                        <h2 className={colHead}>{t('footer.col_services')}</h2>
                        <ul>
                            {serviceLinks.map((l) => (
                                <li key={l.path}><Link to={l.path} className={linkClass}>{l.name}</Link></li>
                            ))}
                        </ul>
                        <ul className="mt-4 flex flex-wrap gap-2" aria-label={t('footer.col_services')}>
                            {footerPillars.map((p, i) => (
                                <li
                                    key={i}
                                    className={cn('rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-300', isAmharic && 'Amharic-font')}
                                >
                                    {isAmharic ? p.am : p.en}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* ── Resources ── */}
                    <div>
                        <h2 className={colHead}>{t('footer.col_resources')}</h2>
                        <ul>
                            {resourceLinks.map((l) => (
                                <li key={l.path}><Link to={l.path} className={linkClass}>{l.name}</Link></li>
                            ))}
                        </ul>
                        {externalLinks.length > 0 && (
                            <>
                                <h3 className={cn('mb-1 mt-5 text-sm font-semibold text-amber-300', isAmharic && 'Amharic-font')}>
                                    {content ? pickLang(isAmharic, content.externalLinksHeadAm, content.externalLinksHead) : t('footer.col_resources')}
                                </h3>
                                <ul>
                                    {externalLinks.map((link, i: number) => (
                                        <li key={`ext-${i}`}>
                                            <a href={link.url} target="_blank" rel="noopener noreferrer" className={cn(linkClass, 'gap-1.5')}>
                                                {pickLang(isAmharic, link.titleAm, link.title)}
                                                <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>

                    {/* ── Contact ── */}
                    <div>
                        <h2 className={colHead}>{t('footer.contact_head')}</h2>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                                <div>
                                    <p className={cn('text-sm font-semibold text-white', isAmharic && 'Amharic-font')}>{locationText}</p>
                                    <p className={cn('text-sm text-slate-400', isAmharic && 'Amharic-font')}>{locationSub}</p>
                                </div>
                            </li>
                            <li>
                                <a href={`tel:${phone}`} className="flex min-h-11 items-center gap-3 text-sm text-white tabular-nums hover:text-emerald-300">
                                    <Phone className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                                    {phone}
                                </a>
                            </li>
                            <li>
                                <a href={`mailto:${email}`} className="flex min-h-11 items-center gap-3 break-all text-sm text-white hover:text-emerald-300">
                                    <Mail className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                                    {email}
                                </a>
                            </li>
                        </ul>
                        <p className={cn('mb-2 mt-5 text-sm font-semibold text-white', isAmharic && 'Amharic-font')}>{t('footer.social')}</p>
                        <ul className="flex gap-2">
                            {socialLinks.map(({ Icon, url, label }) => (
                                <li key={label}>
                                    <a
                                        href={url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 text-emerald-300 transition-colors hover:border-emerald-400 hover:text-white"
                                    >
                                        <Icon className="h-4 w-4" aria-hidden="true" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 md:flex-row">
                    <p className={cn('text-center text-sm text-slate-400 md:text-left', isAmharic && 'Amharic-font')}>
                        &copy; {new Date().getFullYear()}{' '}
                        {isAmharic ? 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል' : 'CCIIRDC'}.{' '}
                        {rights}
                    </p>
                    <p className="text-sm text-slate-400">
                        developed by{' '}
                        <a
                            href="https://www.linkedin.com/in/milkyas-yosef-59343311b/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-emerald-300 hover:text-white"
                        >
                            Milkyas yosef
                        </a>
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
