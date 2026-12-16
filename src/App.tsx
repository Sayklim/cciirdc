import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CommandPalette from './components/common/CommandPalette';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import { FlaskConical } from 'lucide-react';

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
        <div className="text-[11px] font-bold text-emerald-800 tracking-[0.4em] uppercase animate-pulse">Synchronizing Scientific Data</div>
        <div className="h-1 w-40 bg-emerald-100 rounded-full overflow-hidden">
           <div className="h-full bg-emerald-600 w-1/3 animate-[loading_2s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  </div>
);

const MainLayout = () => {
  const { i18n } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col" dir="ltr" lang={i18n.language}>
      <Navbar />
      <main className="flex-grow pt-20 lg:pt-24">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

import { ErrorBoundary } from 'react-error-boundary';
import type { FallbackProps } from 'react-error-boundary';

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => (
  <div className="min-h-screen flex items-center justify-center bg-white p-10 text-center">
    <div className="max-w-md space-y-6">
      <div className="inline-flex items-center justify-center h-16 w-16 bg-red-50 text-red-600 rounded-2xl border border-red-100 mb-4">
        <FlaskConical className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">System Interruption</h1>
      <p className="text-slate-500 text-sm font-medium">{error instanceof Error ? error.message : String(error)}</p>
      <button 
        onClick={resetErrorBoundary} 
        className="btn-primary text-[12px] py-3"
      >
        Restart System
      </button>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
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
              fontFamily: 'DM Sans, sans-serif',
              boxShadow: '0 10px 30px rgba(6, 95, 70, 0.2)'
            } 
          }} 
        />
        <CommandPalette />
        <ErrorBoundary FallbackComponent={ErrorFallback}>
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

              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/:id" element={<ServiceDetail />} />
                <Route path="/news" element={<News />} />
                <Route path="/news/:id" element={<NewsDetail />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/downloads" element={<Downloads />} />
                <Route path="/contact" element={<Contact />} />
              </Route>
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </AuthProvider>
    </Router>
  );
}

export default App;
