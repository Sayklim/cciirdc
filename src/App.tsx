import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { langFromPath, stripLang, localize, isPrivatePath } from './lib/localePath';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CommandPalette from './components/common/CommandPalette';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import { FlaskConical } from 'lucide-react';
import SkipLink from './components/ui/SkipLink';
import { reportClientError } from './lib/reportError';
import { usePageMeta } from './lib/usePageMeta';

import { Toaster } from 'react-hot-toast';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const News = lazy(() => import('./pages/News'));
const Downloads = lazy(() => import('./pages/Downloads'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const NewsDetail = lazy(() => import('./pages/NewsDetail'));
const LoginPage = lazy(() => import('./pages/Login'));
const Gallery = lazy(() => import('./pages/Gallery'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Search = lazy(() => import('./pages/Search'));
const OpenData = lazy(() => import('./pages/OpenData'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#F0FDF9] relative overflow-hidden">
    <div className="absolute inset-0 dot-grid opacity-40 z-0 pointer-events-none" />
    <div className="flex flex-col items-center space-y-8 relative z-10">
      <div className="relative">
        <div className="h-20 w-20 border-t-2 border-emerald-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <FlaskConical className="h-8 w-8 text-emerald-600 animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col items-center gap-4">
        <div role="status" className="text-sm font-semibold text-emerald-800">በመጫን ላይ… / Loading…</div>
        <div className="h-1 w-40 bg-emerald-100 rounded-full overflow-hidden">
           <div className="h-full bg-emerald-600 w-1/3 animate-[loading_2s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  </div>
);

const ROUTE_TITLE_KEYS: Record<string, string> = {
  '/': 'nav.home', '/about': 'nav.about', '/services': 'nav.services', '/news': 'nav.news',
  '/gallery': 'nav.gallery', '/downloads': 'nav.downloads', '/open-data': 'openData.title', '/contact': 'nav.contact',
};

// Sets a per-page title and description (translated) for list pages; detail pages set their own.
const RouteMeta = () => {
  const { t } = useTranslation();
  const { pathname: rawPath } = useLocation();
  const pathname = stripLang(rawPath);
  const key = ROUTE_TITLE_KEYS[pathname];
  const title = pathname === '/'
    ? 'CCIIRDC | Ethiopian Chemical & Construction Research'
    : key ? `${t(key)} | CCIIRDC` : undefined;
  usePageMeta(title, t('meta.description'));
  return null;
};

// The URL decides the language of public pages (/en/... = English). A returning visitor who last chose
// English and lands on an unprefixed page is sent to the English version once, at the start of the visit.
const LanguageSync = () => {
  const { i18n } = useTranslation();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const landed = useRef(false);

  useEffect(() => {
    if (isPrivatePath(pathname)) return;
    if (!landed.current) {
      landed.current = true;
      let stored: string | null = null;
      try { stored = localStorage.getItem('cciirdc_lang'); } catch { /* storage unavailable */ }
      if (stored === 'en' && langFromPath(pathname) === 'am') {
        navigate(localize(pathname, 'en') + search + hash, { replace: true });
        return;
      }
    }
    const lang = langFromPath(pathname);
    if (i18n.language !== lang) i18n.changeLanguage(lang);
  }, [pathname, search, hash, i18n, navigate]);

  return null;
};

const MainLayout = () => {
  const { i18n } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col" dir="ltr" lang={i18n.language}>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-grow pt-20 lg:pt-24 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

import { ErrorBoundary } from 'react-error-boundary';
import type { FallbackProps } from 'react-error-boundary';

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => (
  <div role="alert" className="min-h-screen flex items-center justify-center bg-white p-10 text-center">
    <div className="max-w-md space-y-6">
      <div className="inline-flex items-center justify-center h-16 w-16 bg-red-50 text-red-700 rounded-2xl border border-red-100 mb-4">
        <FlaskConical className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">የሆነ ስህተት ተፈጥሯል / Something went wrong</h1>
      {import.meta.env.DEV && (
        <p className="text-slate-600 text-sm">{error instanceof Error ? error.message : String(error)}</p>
      )}
      <button
        onClick={resetErrorBoundary}
        className="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-6 py-2.5 font-semibold text-white hover:bg-emerald-800"
      >
        እንደገና ሞክር / Try again
      </button>
    </div>
  </div>
);

const publicRoutes = (
  <>
    <Route index element={<Home />} />
    <Route path="about" element={<About />} />
    <Route path="services" element={<Services />} />
    <Route path="services/:id" element={<ServiceDetail />} />
    <Route path="news" element={<News />} />
    <Route path="news/:id" element={<NewsDetail />} />
    <Route path="gallery" element={<Gallery />} />
    <Route path="downloads" element={<Downloads />} />
    <Route path="contact" element={<Contact />} />
    <Route path="search" element={<Search />} />
    <Route path="open-data" element={<OpenData />} />
    <Route path="*" element={<NotFound />} />
  </>
);

function App() {
  return (
    <Router>
      <MotionConfig reducedMotion="user">
      <AuthProvider>
        <SkipLink />
        <RouteMeta />
        <LanguageSync />
        <Toaster 
          position="bottom-right" 
          toastOptions={{ 
            style: { 
              background: '#065F46', 
              color: '#fff', 
              borderRadius: '16px', 
              fontSize: '12px', 
              fontWeight: 600,
              padding: '16px 24px',
              fontFamily: 'var(--font-english)',
              boxShadow: '0 10px 30px rgba(6, 95, 70, 0.2)'
            } 
          }} 
        />
        <CommandPalette />
        <ErrorBoundary FallbackComponent={ErrorFallback} onError={(error) => reportClientError(error, 'react.errorBoundary')}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'editor', 'guest']}>
                    <Admin />
                  </ProtectedRoute>
                }
              />

              {/* Amharic (default) at the original paths, English under /en */}
              <Route element={<MainLayout />}>
                {publicRoutes}
              </Route>
              <Route path="/en" element={<MainLayout />}>
                {publicRoutes}
              </Route>
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </AuthProvider>
      </MotionConfig>
    </Router>
  );
}

export default App;
