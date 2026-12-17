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

    const navLinks = [
        { name: t('nav.home'),      path: '/' },
        { name: t('nav.about'),     path: '/about' },
        { name: t('nav.services'),  path: '/services' },
        { name: t('nav.news'),      path: '/news' },
        { name: t('nav.gallery'),   path: '/gallery' },
        { name: t('nav.downloads'), path: '/downloads' },
        { name: t('nav.contact'),   path: '/contact' },
    ];

    return (
        <header className={cn(
            'fixed top-0 inset-x-0 z-50 transition-all duration-500',
            scrolled
                ? 'bg-white/96 border-b border-slate-100 shadow-[0_4px_24px_rgba(15,23,42,0.06)]'
                : 'bg-white/80 border-b border-transparent'
        )}
            style={{ backdropFilter: 'blur(16px)' }}
        >
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12">
                <div className={cn(
                    'flex items-center justify-between transition-all duration-500',
                    scrolled ? 'h-16' : 'h-20 lg:h-24'
                )}>

                    {/* ── Brand ── */}
                    <Link to="/" className="flex items-center gap-3 lg:gap-4 group shrink-0">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            className={cn(
                                'relative rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100/60 flex items-center justify-center p-2 shrink-0 transition-all duration-500',
                                scrolled ? 'h-11 w-11' : 'h-14 w-14'
                            )}
                        >
                            <img
                                src={brand?.logoUrl || "/logo.png"}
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
                                        'font-black leading-tight transition-all duration-500 Amharic-font',
                                        'text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 to-emerald-600',
                                        scrolled ? 'text-[15px]' : 'text-[17px] lg:text-[19px]'
                                    )}>
                                        {brand?.companyNameAm || 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች'}
                                    </span>
                                    <span className={cn(
                                        'font-bold text-amber-600 leading-tight Amharic-font transition-all duration-500',
                                        scrolled ? 'text-[12px]' : 'text-[14px] lg:text-[15px]'
                                    )}>
                                        {brand?.taglineAm || 'ኢንዱስትሪ ምርምርና ልማት ማዕከል'}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-baseline gap-0.5">
                                        <span className={cn(
                                            'font-black tracking-tight leading-none transition-all duration-500',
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
                                        'font-mono uppercase tracking-[0.12em] text-slate-600 leading-none transition-all duration-500',
                                        scrolled ? 'text-[10px]' : 'text-[10px] lg:text-[11px]'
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
                                        'relative px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-200',
                                        isAmharic && 'Amharic-font text-[14.5px] font-semibold',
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
                            aria-label={`${t('a11y.language')}: ${i18n.language === 'en' ? 'አማርኛ' : 'English'}`}
                            className="flex items-center gap-2 px-3.5 py-2 min-h-11 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors tracking-widest uppercase"
                        >
                            <Globe className="h-4 w-4" aria-hidden="true" />
                            <span lang={i18n.language === 'en' ? 'am' : 'en'}>{i18n.language === 'en' ? 'አማ' : 'EN'}</span>
                        </motion.button>

                        {user && (
                            <Link
                                to="/admin"
                                className="ml-1 flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-semibold bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-[0_4px_12px_rgba(6,95,70,0.3)] hover:shadow-[0_6px_20px_rgba(6,95,70,0.4)] transition-all uppercase tracking-wider"
                            >
                                <LayoutDashboard className="h-3.5 w-3.5" />
                                {t('nav.admin')}
                            </Link>
                        )}
                    </div>

                    {/* ── Mobile Controls ── */}
                    <div className="lg:hidden flex items-center gap-2">
                        <Link to="/search" aria-label={t('search.title')} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100">
                            <Search className="h-5 w-5" aria-hidden="true" />
                        </Link>
                        <button
                            onClick={toggleLanguage}
                            aria-label={`${t('a11y.language')}: ${i18n.language === 'en' ? 'አማርኛ' : 'English'}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase"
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
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="lg:hidden overflow-hidden border-t border-slate-100 bg-white"
                    >
                        <div className="px-4 py-4 space-y-1">
                            {navLinks.map((link, idx) => {
                                const isActive = currentPath === link.path;
                                return (
                                    <motion.div
                                        key={link.path}
                                        initial={{ opacity: 0, x: -12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.04 }}
                                    >
                                        <Link
                                            to={link.path}
                                            aria-current={isActive ? 'page' : undefined}
                                            onClick={() => setIsOpen(false)}
                                            className={cn(
                                                'flex items-center justify-between px-5 py-4 rounded-2xl text-[15px] font-semibold transition-all',
                                                isAmharic && 'Amharic-font',
                                                isActive
                                                    ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-[0_4px_12px_rgba(6,95,70,0.25)]'
                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                            )}
                                        >
                                            {link.name}
                                            <ChevronRight className={cn('h-4 w-4', isActive ? 'text-white/70' : 'text-slate-300')} />
                                        </Link>
                                    </motion.div>
                                );
                            })}

                            {user && (
                                <Link
                                    to="/admin"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-amber-50 text-amber-700 text-[15px] font-semibold border border-amber-100 mt-2"
                                >
                                    <LayoutDashboard className="h-5 w-5" />
                                    {t('nav.admin')}
                                </Link>
                            )}
                        </div>
                        {/* Mini footer in mobile menu */}
                        <div className="px-4 pb-4">
                            <div className="px-5 py-3 rounded-2xl bg-emerald-50 border border-emerald-100">
                                <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-600">
                                    {isAmharic ? (brand?.parentOrgAm || 'የኢንዱስትሪ ሚኒስቴር') : (brand?.parentOrg || 'Ministry of Industry')} • {isAmharic ? (brand?.countryAm || 'ኢትዮጵያ') : (brand?.country || 'Ethiopia')}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;
