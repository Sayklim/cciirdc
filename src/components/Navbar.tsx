import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { Link } from './common/LocalizedLink';
import { stripLang, localize, isPrivatePath } from '../lib/localePath';
import { Menu, X, Globe, LayoutDashboard, ChevronRight, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '../context/AuthContext';
import { brandService, type BrandContent } from '../services/brandService';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Navbar = () => {
    const { t, i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const { user } = useAuth();
    // The mobile menu is open only for the page it was opened on, so navigating closes it
    const [openPath, setOpenPath] = useState<string | null>(null);
    const [scrolled, setScrolled] = useState(false);
    const [brand, setBrand] = useState<BrandContent | null>(null);
    const location = useLocation();
    const navigate = useNavigate();
    const currentPath = stripLang(location.pathname); // path without the language prefix
    const isOpen = openPath === location.pathname;
    const setIsOpen = (open: boolean) => setOpenPath(open ? location.pathname : null);

    useEffect(() => {
        brandService.getBrandContent().then(setBrand);
    }, []);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleLanguage = () => {
        const newLang = i18n.language === 'en' ? 'am' : 'en';
        i18n.changeLanguage(newLang);
        // Public pages have one URL per language, so switching language switches URL
        if (!isPrivatePath(location.pathname)) navigate(localize(currentPath, newLang) + location.search + location.hash);
    };

    // Six main items; the logo is the link home on desktop. The phone menu keeps an explicit Home entry.
    const navLinks = [
        { name: t('nav.about'),     path: '/about' },
        { name: t('nav.services'),  path: '/services' },
        { name: t('nav.news'),      path: '/news' },
        { name: t('nav.downloads'), path: '/downloads' },
        { name: t('nav.gallery'),   path: '/gallery' },
        { name: t('nav.contact'),   path: '/contact' },
    ];
    const mobileLinks = [{ name: t('nav.home'), path: '/' }, ...navLinks];

    // Full-screen phone menu: close on Escape and stop the page behind from scrolling
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenPath(null); };
        document.addEventListener('keydown', onKey);
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = previous;
        };
    }, [isOpen]);

    return (
        <header className={cn(
            'fixed top-0 inset-x-0 z-50 transition-all duration-500',
            scrolled
                ? 'bg-white/96 border-b border-slate-100 shadow-[0_4px_24px_rgba(15,23,42,0.06)]'
                : 'bg-white/80 border-b border-transparent'
        )}
            style={{ backdropFilter: 'blur(16px)' }}
        >
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 xl:px-12">
                <div className={cn(
                    'flex items-center justify-between transition-all duration-500',
                    scrolled ? 'h-16' : 'h-16 lg:h-24'
                )}>

                    {/* ── Brand ── */}
                    <Link to="/" className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 lg:max-w-[220px] lg:flex-none lg:gap-4 xl:max-w-none group">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            className={cn(
                                'relative rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100/60 flex items-center justify-center p-2 shrink-0 transition-all duration-500',
                                scrolled ? 'h-11 w-11' : 'h-12 w-12 sm:h-14 sm:w-14'
                            )}
                        >
                            <img
                                src={brand?.logoUrl || "/logo-96.png"}
                                srcSet={brand?.logoUrl ? undefined : "/logo-96.png 1x, /logo-192.png 2x"}
                                width={56}
                                height={56}
                                alt=""
                                className="h-full w-full object-contain"
                            />
                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/5 to-transparent" />
                        </motion.div>

                        <motion.div
                            key={i18n.language}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col"
                        >
                            {isAmharic ? (
                                <>
                                    <span className={cn(
                                        'line-clamp-2 font-bold leading-tight! transition-all duration-500 Amharic-font',
                                        'text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 to-emerald-600',
                                        scrolled ? 'text-sm lg:text-base' : 'text-sm sm:text-base lg:text-[19px]'
                                    )}>
                                        {brand?.companyNameAm || 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች'}
                                    </span>
                                    <span className={cn(
                                        'truncate font-bold text-amber-600 leading-tight! Amharic-font transition-all duration-500',
                                        'text-xs lg:text-base'
                                    )}>
                                        {brand?.taglineAm || 'ኢንዱስትሪ ምርምርና ልማት ማዕከል'}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-baseline gap-0.5">
                                        <span className={cn(
                                            'font-bold tracking-tight leading-none transition-all duration-500',
                                            'text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600',
                                            scrolled ? 'text-[22px]' : 'text-[26px] lg:text-[30px]'
                                        )}>
                                            {brand?.abbreviation || 'CCI'}
                                        </span>
                                        <span className={cn(
                                            'font-light tracking-tight leading-none transition-all duration-500 text-amber-500',
                                            scrolled ? 'text-[22px]' : 'text-[26px] lg:text-[30px]'
                                        )}>
                                            {brand?.abbreviationAlt || 'IRDC'}
                                        </span>
                                    </div>
                                    <span className={cn(
                                        'truncate font-mono text-slate-600 leading-none transition-all duration-500',
                                        scrolled ? 'text-xs' : 'text-xs lg:text-xs'
                                    )}>
                                        {brand?.tagline || 'Research & Development Center'}
                                    </span>
                                </>
                            )}
                        </motion.div>
                    </Link>

                    {/* ── Desktop Nav ── */}
                    <nav aria-label={t('a11y.menu')} className="hidden lg:flex items-center gap-1">
                        {navLinks.map((link) => {
                            const isActive = currentPath === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={cn(
                                        'relative px-2 xl:px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200',
                                        isAmharic && 'Amharic-font text-sm font-semibold',
                                        isActive
                                            ? 'text-emerald-700 font-bold'
                                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                                    )}
                                >
                                    {link.name}
                                    {isActive && (
                                        <motion.span
                                            layoutId="nav-indicator"
                                            className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-0.5 w-5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* ── Desktop Actions ── */}
                    <div className="hidden lg:flex items-center gap-2">
                        <div className="h-5 w-px bg-slate-200 mx-1" />
                        <Link to="/search" aria-label={t('search.title')} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100">
                            <Search className="h-5 w-5" aria-hidden="true" />
                        </Link>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={toggleLanguage}
                            aria-label={`${i18n.language === 'en' ? 'አማ' : 'EN'} - ${t('a11y.language')}: ${i18n.language === 'en' ? 'አማርኛ' : 'English'}`}
                            className="flex items-center gap-2 px-3.5 py-2 min-h-11 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                        >
                            <Globe className="h-4 w-4" aria-hidden="true" />
                            <span lang={i18n.language === 'en' ? 'am' : 'en'}>{i18n.language === 'en' ? 'አማ' : 'EN'}</span>
                        </motion.button>

                        <Link
                            to="/contact"
                            className={cn(
                                'inline-flex min-h-11 items-center whitespace-nowrap rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800',
                                isAmharic && 'Amharic-font'
                            )}
                        >
                            {t('nav.request_service')}
                        </Link>

                        {user && (
                            <Link
                                to="/admin"
                                className="ml-1 flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-200 text-emerald-800 hover:bg-emerald-50 transition-colors"
                            >
                                <LayoutDashboard className="h-3.5 w-3.5" />
                                {t('nav.admin')}
                            </Link>
                        )}
                    </div>

                    {/* ── Mobile Controls ── */}
                    <div className="lg:hidden flex shrink-0 items-center gap-1">
                        <Link to="/search" aria-label={t('search.title')} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100">
                            <Search className="h-5 w-5" aria-hidden="true" />
                        </Link>
                        <button
                            onClick={toggleLanguage}
                            aria-label={`${i18n.language === 'en' ? 'አማ' : 'EN'} - ${t('a11y.language')}: ${i18n.language === 'en' ? 'አማርኛ' : 'English'}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold"
                        >
                            <Globe className="h-4 w-4" aria-hidden="true" />
                            <span lang={i18n.language === 'en' ? 'am' : 'en'}>{i18n.language === 'en' ? 'አማ' : 'EN'}</span>
                        </button>
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label={isOpen ? t('a11y.closeMenu') : t('a11y.openMenu')}
                            aria-expanded={isOpen}
                            aria-controls="mobile-menu"
                            className={cn(
                                'inline-flex min-h-11 min-w-11 items-center justify-center p-2.5 rounded-xl border transition-all duration-200',
                                isOpen
                                    ? 'bg-emerald-700 text-white border-emerald-700'
                                    : 'bg-slate-50 text-slate-700 border-slate-100'
                            )}
                        >
                            {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Mobile Menu ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        id="mobile-menu"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="lg:hidden absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-100 bg-white"
                    >
                        <nav aria-label={t('a11y.menu')} className="px-4 pt-3">
                            <ul className="divide-y divide-slate-100">
                                {mobileLinks.map((link) => {
                                    const isActive = currentPath === link.path;
                                    return (
                                        <li key={link.path}>
                                            <Link
                                                to={link.path}
                                                aria-current={isActive ? 'page' : undefined}
                                                onClick={() => setIsOpen(false)}
                                                className={cn(
                                                    'flex min-h-14 items-center justify-between px-2 text-lg font-semibold',
                                                    isAmharic && 'Amharic-font',
                                                    isActive ? 'text-emerald-700' : 'text-slate-800'
                                                )}
                                            >
                                                {link.name}
                                                <ChevronRight className={cn('h-5 w-5', isActive ? 'text-emerald-600' : 'text-slate-400')} aria-hidden="true" />
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>

                        <div className="space-y-3 px-4 pb-8 pt-5">
                            <Link
                                to="/contact"
                                onClick={() => setIsOpen(false)}
                                className={cn(
                                    'flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 text-base font-semibold text-white',
                                    isAmharic && 'Amharic-font'
                                )}
                            >
                                {t('nav.request_service')}
                            </Link>
                            {user && (
                                <Link
                                    to="/admin"
                                    onClick={() => setIsOpen(false)}
                                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-200 text-base font-semibold text-emerald-800"
                                >
                                    <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                                    {t('nav.admin')}
                                </Link>
                            )}
                            <p className="pt-2 text-center text-sm text-slate-600">
                                {isAmharic ? (brand?.parentOrgAm || 'የኢንዱስትሪ ሚኒስቴር') : (brand?.parentOrg || 'Ministry of Industry')} • {isAmharic ? (brand?.countryAm || 'ኢትዮጵያ') : (brand?.country || 'Ethiopia')}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;
