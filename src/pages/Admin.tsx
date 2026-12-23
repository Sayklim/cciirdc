import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity, FileUp, Newspaper, LogOut, BarChart3,
    Settings, Home, Info, Phone, Shield, Lock,
    Globe, Camera, MessageSquare,
    Database, Mail, Layout, FlaskConical, Sparkles
} from 'lucide-react';
import { ResearchActivityChart, SectorPerformanceChart } from '../components/admin/OverviewCharts';
import NewsManager from '../components/admin/NewsManager';
import ResourceManager from '../components/admin/ResourceManager';
import ServiceManager from '../components/admin/ServiceManager';
import AboutManager from '../components/admin/AboutManager';
import ContactManager from '../components/admin/ContactManager';
import HomeManager from '../components/admin/HomeManager';
import GalleryManager from '../components/admin/GalleryManager';
import UserManager from '../components/admin/UserManager';
import FeedbackManager from '../components/admin/FeedbackManager';
import MessagesManager from '../components/admin/MessagesManager';
import WorkflowManager from '../components/admin/WorkflowManager';
import MediaLibrary from '../components/admin/MediaLibrary';
import AuditLog from '../components/admin/AuditLog';
import Alert from '../components/ui/Alert';
import SecuritySettings from '../components/admin/SecuritySettings';
import FooterManager from '../components/admin/FooterManager';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { newsService } from '../services/newsService';
import { resourceService } from '../services/resourceService';
import { feedbackService } from '../services/feedbackService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const ROLE_COLOR: Record<string, string> = {
    admin: 'bg-emerald-600 text-white',
    editor: 'bg-teal-600 text-white',
    guest: 'bg-slate-100 text-slate-500',
};

const Admin = () => {
    const { user, logout, mfaEnrollmentRequired } = useAuth();
    const navigate = useNavigate();
    const [chosenTab, setActiveTab] = useState('overview');
    // Until an administrator has set up two-factor authentication (when required), only that screen is available
    const activeTab = mfaEnrollmentRequired ? 'security' : chosenTab;

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const [counts, setCounts] = useState({ users: 0, news: 0, resources: 0, feedback: 0 });

    useEffect(() => {
        const fetchCounts = async () => {
            try {
                const [users, newsRes, resourceRes, feedbackRes] = await Promise.all([
                    userService.getUsers(),
                    newsService.getAllNews({ summary: true, admin: true }),
                    resourceService.getResourceContent({ admin: true }),
                    feedbackService.getAllFeedback()
                ]);
                setCounts({
                    users: users.length,
                    news: newsRes.length,
                    resources: resourceRes.items.length,
                    feedback: feedbackRes.length
                });
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            }
        };
        fetchCounts();
    }, []);

    if (!user) return null;

    const stats = [
        {
            label: 'News Articles',
            value: counts.news,
            change: 'Published Updates',
            icon: <Newspaper className="h-5 w-5" />,
            accent: 'text-emerald-800',
            bg: 'bg-emerald-50',
        },
        {
            label: 'Downloads',
            value: counts.resources,
            change: 'Resource Assets',
            icon: <Database className="h-5 w-5" />,
            accent: 'text-amber-800',
            bg: 'bg-amber-50',
        },
        {
            label: 'Feedback',
            value: counts.feedback,
            change: 'Citizen Inquiries',
            icon: <MessageSquare className="h-5 w-5" />,
            accent: 'text-teal-800',
            bg: 'bg-teal-50',
        },
    ];

    const navGroups = [
        {
            label: 'Overview',
            items: [
                { id: 'overview', icon: <BarChart3 className="h-4 w-4" />, label: 'Dashboard', roles: ['admin', 'editor', 'guest'] },
            ],
        },
        {
            label: 'Content',
            items: [
                { id: 'news', icon: <Newspaper className="h-4 w-4" />, label: 'News', roles: ['admin', 'editor', 'guest'] },
                { id: 'services', icon: <Settings className="h-4 w-4" />, label: 'Services', roles: ['admin', 'editor', 'guest'] },
                { id: 'downloads', icon: <FileUp className="h-4 w-4" />, label: 'Resources (documents)', roles: ['admin', 'editor', 'guest'] },
                { id: 'gallery', icon: <Camera className="h-4 w-4" />, label: 'Gallery', roles: ['admin', 'editor', 'guest'] },
                { id: 'workflow', icon: <Activity className="h-4 w-4" />, label: 'Review and trash', roles: ['admin', 'editor'] },
            ],
        },
        {
            label: 'Pages',
            items: [
                { id: 'home', icon: <Home className="h-4 w-4" />, label: 'Home page', roles: ['admin', 'guest'] },
                { id: 'about', icon: <Info className="h-4 w-4" />, label: 'About page', roles: ['admin', 'guest'] },
                { id: 'contact', icon: <Phone className="h-4 w-4" />, label: 'Contact page', roles: ['admin', 'guest'] },
                { id: 'footer', icon: <Globe className="h-4 w-4" />, label: 'Footer and links', roles: ['admin', 'guest'] },
            ],
        },
        {
            label: 'Media and messages',
            items: [
                { id: 'media', icon: <Camera className="h-4 w-4" />, label: 'Media library', roles: ['admin', 'editor'] },
                { id: 'messages', icon: <Mail className="h-4 w-4" />, label: 'Messages', roles: ['admin', 'editor'] },
                { id: 'feedback', icon: <MessageSquare className="h-4 w-4" />, label: 'Feedback', roles: ['admin'] },
            ],
        },
        {
            label: 'Users and security',
            items: [
                { id: 'users', icon: <Shield className="h-4 w-4" />, label: 'Users', roles: ['admin'] },
                { id: 'audit', icon: <FlaskConical className="h-4 w-4" />, label: 'Activity log', roles: ['admin'] },
                { id: 'security', icon: <Lock className="h-4 w-4" />, label: 'My security (2-step sign-in)', roles: ['admin', 'editor', 'guest'] },
            ],
        },
    ];
    const allowedGroups = navGroups
        .map(g => ({ ...g, items: g.items.filter(i => i.roles.includes(user.role)) }))
        .filter(g => g.items.length > 0);

    return (
        <div className="flex min-h-screen bg-white">
            {/* Background Atmosphere */}
            <div className="fixed inset-0 dot-grid opacity-30 z-0 pointer-events-none" />

            {/* ── Sidebar ── */}
            <motion.aside
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                className="w-80 bg-white hidden lg:flex flex-col border-r border-emerald-50 fixed top-0 left-0 h-screen z-30 shadow-2xl overflow-hidden"
            >
                <div className="relative z-10 flex flex-col h-full p-8">
                    {/* Brand */}
                    <div className="flex items-center gap-5 mb-14 group">
                        <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center p-2.5 shadow-xl border border-emerald-50 group-hover:border-emerald-200 transition-all duration-700">
                            <img src="/logo.png" alt="CCIIRDC" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex flex-col">
                            <div className="flex flex-col">
                                <span className="font-bold text-emerald-800 text-xs tracking-tight leading-none">CCIIRDC</span>
                                <span className="font-bold text-amber-800 text-xs leading-none mt-1">Admin Panel</span>
                            </div>
                            <div className="h-[2px] w-8 bg-emerald-100 mt-2 group-hover:w-full transition-all duration-700" />
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav aria-label="Admin sections" className="flex-grow space-y-6 overflow-y-auto hide-scrollbar">
                        {allowedGroups.map((group) => {
                            const filtered = group.items;
                            return (
                                <div key={group.label} role="group" aria-label={group.label}>
                                    <div className="px-4 mb-3 text-sm font-bold text-slate-600">
                                        {group.label}
                                    </div>
                                    <div className="space-y-1">
                                        {filtered.map((item) => {
                                            const isActive = activeTab === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => setActiveTab(item.id)}
                                                    aria-current={isActive ? 'page' : undefined}
                                                    className={cn(
                                                        "flex items-center w-full min-h-11 px-4 py-2.5 rounded-xl transition-colors font-semibold text-sm relative group",
                                                        isActive
                                                            ? "bg-emerald-700 text-white shadow-lg shadow-emerald-900/20"
                                                            : "text-slate-700 hover:text-emerald-800 hover:bg-emerald-50"
                                                    )}
                                                >
                                                    <span className="mr-3">
                                                        {item.icon}
                                                    </span>
                                                    {item.label}
                                                    {isActive && (
                                                        <motion.div
                                                            layoutId="navIndicator"
                                                            className="ml-auto h-1.5 w-1.5 bg-amber-400 rounded-full shadow-glow"
                                                        />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </nav>

                    {/* Footer Actions */}
                    <div className="pt-8 border-t border-slate-50 space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <div
                                aria-hidden="true"
                                className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-md"
                            >
                                {user.username.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="font-bold text-slate-900 text-xs tracking-tight truncate">{user.username}</p>
                                <span className={cn("inline-block px-2 py-0.5 rounded-md text-xs font-bold mt-1 shadow-sm", ROLE_COLOR[user.role])}>
                                    {user.role}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center w-full min-h-11 px-4 py-2.5 rounded-xl text-red-700 hover:bg-red-50 transition-colors font-semibold text-sm"
                        >
                            <LogOut className="h-4 w-4 mr-4" />
                            Sign out
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* ── Main ── */}
            <div className="flex-grow lg:ml-80 min-h-screen flex flex-col relative z-10">
                {/* Header */}
                <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-emerald-50 px-4 py-4 lg:px-12 lg:py-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-8 w-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-800">
                             {navGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.icon}
                        </div>
                        <h1 className="font-bold text-slate-900 text-lg lg:text-xl tracking-tight leading-none">
                            {navGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.label ?? 'Dashboard'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-11 items-center gap-2 px-4 rounded-xl bg-white border border-emerald-200 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
                        >
                            <Layout className="h-4 w-4" aria-hidden="true" />
                            <span>View public site</span>
                        </a>
                        <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center font-bold text-emerald-700 shadow-sm">
                            {user.username[0].toUpperCase()}
                        </div>
                    </div>
                </header>

                <main className="flex-grow p-4 lg:p-12">
                    {/* Phones and tablets have no sidebar: a labelled list of sections replaces it */}
                    <div className="mb-6 lg:hidden">
                        <label htmlFor="admin-section" className="mb-1.5 block text-sm font-semibold text-slate-800">Section</label>
                        <select
                            id="admin-section"
                            value={activeTab}
                            onChange={(e) => setActiveTab(e.target.value)}
                            disabled={mfaEnrollmentRequired}
                            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
                        >
                            {allowedGroups.map(g => (
                                <optgroup key={g.label} label={g.label}>
                                    {g.items.map(i => <option key={i.id} value={i.id}>{i.label}</option>)}
                                </optgroup>
                            ))}
                        </select>
                    </div>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            transition={{ duration: 0.3 }}
                        >
                            {mfaEnrollmentRequired && <Alert tone="error" className="mb-6">Administrators must turn on two-factor authentication before they can continue.</Alert>}
                            {activeTab === 'overview' ? (
                                <div className="space-y-12">
                                    {/* Quick Stats */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                        {stats.map((stat, i) => (
                                            <div key={i} className="sci-card p-10 group overflow-hidden bg-white border-emerald-50 shadow-sm hover:shadow-xl transition-all duration-500">
                                                <div className="absolute top-0 right-0 p-8 text-6xl font-bold text-slate-50 group-hover:text-emerald-500/5 transition-colors pointer-events-none select-none">
                                                    {(i + 1).toString().padStart(2, '0')}
                                                </div>
                                            <div className="relative z-10">
                                                    <div className="flex items-center justify-between mb-8">
                                                        <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center border border-emerald-50 bg-white shadow-md transition-transform duration-500 group-hover:scale-110", stat.accent)}>
                                                            {stat.icon}
                                                        </div>
                                                    </div>
                                                    <p className="font-mono text-xs font-bold text-slate-600 mb-2">{stat.label}</p>
                                                    <div className="text-5xl font-bold text-slate-900 tracking-tight mb-2">{stat.value}</div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-1 w-1 bg-emerald-500 rounded-full animate-pulse" />
                                                        <p className="font-mono text-xs font-bold text-emerald-800">{stat.change}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Core Charts */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        {[
                                            { title: 'Research Trajectory', sub: 'Monthly Growth Metrics', icon: <Activity className="h-4 w-4" />, chart: <ResearchActivityChart /> },
                                            { title: 'Sector Efficiency', sub: 'Cluster Distribution', icon: <FlaskConical className="h-4 w-4" />, chart: <SectorPerformanceChart /> },
                                        ].map(({ title, sub, icon, chart }) => (
                                            <div key={title} className="sci-card p-10 bg-white border-emerald-50 shadow-md">
                                                <div className="flex items-center justify-between mb-10">
                                                    <div>
                                                        <div className="badge-green mb-3 py-1">
                                                            <Sparkles className="h-3 w-3" />
                                                            <span className="font-mono text-xs font-bold">Analytics_Active</span>
                                                        </div>
                                                        <h3 className="font-bold text-slate-900 text-xl tracking-tight">{title}</h3>
                                                        <p className="font-mono text-xs font-bold text-slate-600 mt-1">{sub}</p>
                                                    </div>
                                                    <div className="h-12 w-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-800 shadow-sm">
                                                        {icon}
                                                    </div>
                                                </div>
                                                <div className="opacity-90">{chart}</div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* System Logs */}
                                    <div className="sci-card overflow-hidden bg-white border-emerald-50 shadow-md">
                                        <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                                            <div>
                                                <h2 className="font-bold text-slate-900 text-lg tracking-tight">Recent System Logs</h2>
                                                <p className="font-mono text-xs font-bold text-slate-600 mt-1">Real-time status updates</p>
                                            </div>
                                            <div className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
                                        </div>
                                        <div className="divide-y divide-slate-50">
                                            {[
                                                { log: 'Institutional data cluster re-indexed', ts: '2026-04-28 17:24', status: 'success' },
                                                { log: 'Scientific visual assets synchronized', ts: '2026-04-28 17:15', status: 'success' },
                                                { log: 'User access levels verified', ts: '2026-04-28 16:12', status: 'info' },
                                            ].map(({ log, ts }, i) => (
                                                <div key={i} className="flex items-center gap-6 px-10 py-6 hover:bg-emerald-50/30 transition-all">
                                                    <div className="h-2 w-2 bg-emerald-500 rounded-full flex-shrink-0" />
                                                    <div>
                                                        <p className="font-bold text-slate-800 text-sm tracking-tight">{log}</p>
                                                        <p className="font-mono text-xs font-bold text-slate-600 mt-1">{ts}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : activeTab === 'news' ? (
                                <NewsManager readOnly={false} />
                            ) : activeTab === 'home' ? (
                                <HomeManager readOnly={false} />
                            ) : activeTab === 'about' ? (
                                <AboutManager readOnly={false} />
                            ) : activeTab === 'contact' ? (
                                <ContactManager readOnly={false} />
                            ) : activeTab === 'downloads' ? (
                                <ResourceManager readOnly={false} />
                            ) : activeTab === 'services' ? (
                                <ServiceManager readOnly={false} />
                            ) : activeTab === 'gallery' ? (
                                <GalleryManager readOnly={false} />
                            ) : activeTab === 'users' ? (
                                <UserManager />
                            ) : activeTab === 'workflow' ? (
                                <WorkflowManager />
                            ) : activeTab === 'media' ? (
                                <MediaLibrary />
                            ) : activeTab === 'audit' ? (
                                <AuditLog />
                            ) : activeTab === 'messages' ? (
                                <MessagesManager />
                            ) : activeTab === 'feedback' ? (
                                <FeedbackManager readOnly={false} />
                            ) : activeTab === 'footer' ? (
                                <FooterManager readOnly={false} />
                            ) : activeTab === 'security' ? (
                                <SecuritySettings />
                            ) : (
                                <div className="sci-card p-24 text-center">
                                    <Shield className="h-16 w-16 text-slate-100 mx-auto mb-8" />
                                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-4">Module Unlinked</h2>
                                    <p className="font-mono text-xs font-bold text-slate-600">Selected scientific module is unavailable in this cluster.</p>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};

export default Admin;
