import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Edit2, Trash2, X, Save,
    AlertTriangle, Layout, Activity, Shield
} from 'lucide-react';
import { newsService, type NewsContent } from '../../services/newsService';
import { type NewsItem } from '../../data/newsData';
import ImageUpload from '../common/ImageUpload';
import ContentWorkflowPanel from './ContentWorkflowPanel';
import StatusBadge from './StatusBadge';

const NewsManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<NewsContent | null>(null);
    const [activeSection, setActiveSection] = useState<'items' | 'header'>('items');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const [activeLangTab, setActiveLangTab] = useState<'EN' | 'AM'>('EN');
    const [isSaving, setIsSaving] = useState(false);

    // Form states
    const [formData, setFormData] = useState<Partial<NewsItem>>({
        title: '',
        titleAm: '',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        category: 'General',
        excerpt: '',
        excerptAm: '',
        content: '',
        contentAm: '',
        image: '/images/lab.webp'
    });

    useEffect(() => {
        const fetchContent = async () => {
            const data = await newsService.getNewsContent({ admin: true });
            setContent(data);
        };
        fetchContent();
    }, []);

    const handleOpenModal = (item: NewsItem | null = null) => {
        if (item) {
            setEditingItem(item);
            setFormData(item);
        } else {
            setEditingItem(null);
            setFormData({
                id: `NEWS-${Date.now()}`,
                title: '',
                titleAm: '',
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                category: 'General',
                excerpt: '',
                excerptAm: '',
                content: '',
                contentAm: '',
                image: '/images/lab.webp'
            });
        }
        setActiveLangTab('EN');
        setIsModalOpen(true);
    };

    const handleSaveItem = async () => {
        if (!formData.title && !formData.titleAm) return;
        setIsSaving(true);
        try {
            if (editingItem) {
                await newsService.updateNews(formData as NewsItem);
            } else {
                await newsService.addNews(formData as NewsItem);
            }
            const data = await newsService.getNewsContent({ admin: true });
            setContent(data);
            setIsModalOpen(false);
            toast.success("Saved successfully");
        } catch (error) {
            console.error("Failed to save news item", error);
            toast.error("Failed to save news item");
        } finally {
            setIsSaving(false);
        }
    };

    const handleHeaderUpdate = (field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            header: { ...content.header, [field]: value }
        });
    };

    const handleSave = async () => {
        if (!content) return;
        setIsSaving(true);
        try {
            await newsService.updateNewsHeader(content.header);
            setIsSaving(false);
            toast.success("Updated successfully");
        } catch (error) {
            console.error("Failed to update news header", error);
            toast.error("Failed to update news header");
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await newsService.deleteNews(id);
            const data = await newsService.getNewsContent({ admin: true });
            setContent(data);
            setIsDeleting(null);
            toast.success("Deleted successfully");
        } catch (error) {
            console.error("Failed to delete news item", error);
            toast.error("Failed to delete news item");
        }
    };

    if (!content) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-black text-[#111111] tracking-tighter uppercase">News Editor</h2>
                    <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-1 flex items-center gap-2">
                        <Activity className="h-3 w-3 text-blue-600" /> Content Editor
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Section Tabs */}
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button
                            onClick={() => setActiveSection('items')}
                            className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeSection === 'items' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Articles
                        </button>
                        <button
                            onClick={() => setActiveSection('header')}
                            className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeSection === 'header' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Page Header
                        </button>
                    </div>
                    {!readOnly ? (
                        <>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="bg-white border border-gray-200 hover:border-blue-600 text-gray-600 hover:text-blue-600 px-5 py-2.5 rounded-2xl font-black text-[10px] tracking-widest flex items-center gap-2 transition-all uppercase"
                            >
                                {isSaving ? <div className="h-3.5 w-3.5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                {isSaving ? 'Saving...' : 'Save Header'}
                            </button>
                            <button
                                onClick={() => handleOpenModal()}
                                className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-black text-[10px] tracking-widest uppercase"
                            >
                                <Plus className="h-4 w-4 mr-2" /> Add Article
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-2 bg-gray-50 text-gray-400 px-6 py-3 rounded-2xl border border-gray-100 font-black text-[10px] tracking-widest uppercase">
                            <Shield className="h-4 w-4 opacity-50" /> Read-Only
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeSection === 'header' ? (
                    <motion.div
                        key="header"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="bg-white p-10 rounded-3xl border border-gray-100 shadow-lg space-y-12 relative overflow-hidden"
                    >
                                                <div className="flex justify-between items-center bg-gray-50/50 p-6 rounded-2xl border border-gray-100 relative z-10">
                            <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center">
                                <Layout className="h-4 w-4 mr-4" /> Page Header Metadata
                            </h3>
                            <div className="flex bg-white border border-gray-100 p-1.5 rounded-xl shadow-sm">
                                {['EN', 'AM'].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                        className={`px-5 py-2 rounded-lg text-[9px] font-black transition-all ${activeLangTab === l ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-10 relative z-10">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Display Title</label>
                                <input
                                    type="text"
                                    value={activeLangTab === 'EN' ? content.header.title : content.header.titleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'title' : 'titleAm', e.target.value)}
                                    className={`w-full bg-gray-50 border border-transparent rounded-2xl p-6 text-xl font-black text-[#111111] focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Executive Summary</label>
                                <textarea
                                    rows={4}
                                    value={activeLangTab === 'EN' ? content.header.subtitle : content.header.subtitleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'subtitle' : 'subtitleAm', e.target.value)}
                                    className={`w-full bg-gray-50 border border-transparent rounded-2xl p-8 text-[15px] font-bold text-gray-500 leading-relaxed focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all resize-none italic ${activeLangTab === 'AM' ? 'Amharic-font text-base' : ''}`}
                                />
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {content.items.map((item) => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm group relative overflow-hidden flex flex-col md:flex-row gap-8 items-center hover:shadow-xl transition-all"
                            >
                                <div className="h-32 w-full md:w-52 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-50 shadow-inner">
                                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                                </div>
                                <div className="flex-grow space-y-3 text-center md:text-left">
                                    <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-[9px] font-black tracking-widest text-[#111111] uppercase font-technical">
                                        <span className="text-blue-600 bg-blue-50/50 px-3 py-1 rounded-full">{item.id}</span>
                                        <StatusBadge status={item.status} />
                                        <span className="text-gray-400">{item.date}</span>
                                        <span className="bg-gray-50 border border-gray-100 px-3 py-1 rounded-full text-gray-500">{item.category}</span>
                                    </div>
                                    <h3 className="text-lg font-black text-[#111111] tracking-tight uppercase line-clamp-1 Amharic-font">{item.title}</h3>
                                    <p className="text-[13px] text-gray-500 font-bold line-clamp-1 Amharic-font opacity-70 leading-relaxed">{item.excerpt}</p>
                                </div>
                                <div className="flex items-center space-x-3 pr-4">
                                    <button
                                        onClick={() => handleOpenModal(item)}
                                        className="h-12 w-12 rounded-2xl bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-white hover:shadow-xl transition-all flex items-center justify-center btn-haptic border border-gray-100 shadow-sm"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => setIsDeleting(item.id)}
                                        className="h-12 w-12 rounded-2xl bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-white hover:shadow-xl transition-all flex items-center justify-center btn-haptic border border-gray-100 shadow-sm"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </AnimatePresence>

            {/* Modal */}
            {createPortal(
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
                                <div className="flex items-center space-x-4">
                                    <h3 className="text-2xl font-black tracking-tighter uppercase text-[#111111]">
                                        {editingItem ? 'Edit News' : 'Add New News'}
                                    </h3>
                                </div>
                                <div className="flex items-center space-x-4 sm:space-x-6">
                                    <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                                        {['EN', 'AM'].map(l => (
                                            <button
                                                key={l}
                                                onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                                className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${activeLangTab === l ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-[#111111]'}`}
                                            >
                                                {l}
                                            </button>
                                        ))}
                                    </div>
                                    <button onClick={() => setIsModalOpen(false)} className="h-10 w-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all shadow-sm">
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 sm:p-8 overflow-y-auto space-y-8 custom-scrollbar-light bg-white relative grow">
                                <ContentWorkflowPanel entity="news" id={editingItem?.id} status={formData.status} onStatusChange={(status) => setFormData({ ...formData, status })} />
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Title</label>
                                        <input
                                            type="text"
                                            value={activeLangTab === 'EN' ? formData.title : (formData.titleAm || '')}
                                            onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'title' : 'titleAm']: e.target.value })}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-black text-[#111111] focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                            placeholder="Enter report title..."
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Category</label>
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-black text-[#111111] focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all appearance-none"
                                        >
                                            {['Quality', 'R&D', 'Innovation', 'Fiber Research', 'Apparel', 'Sustainability', 'Workshop', 'Survey', 'Market Access', 'General'].map(c => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-3 relative z-10">
                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Timestamp</label>
                                    <input
                                        type="text"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-black text-[#111111] focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all"
                                        placeholder="e.g. Mar 01, 2026"
                                    />
                                </div>

                                <div className="space-y-3 relative z-10">
                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Excerpt</label>
                                    <textarea
                                        rows={2}
                                        value={activeLangTab === 'EN' ? formData.excerpt : (formData.excerptAm || '')}
                                        onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'excerpt' : 'excerptAm']: e.target.value })}
                                        className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold text-gray-600 focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all resize-none ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                        placeholder="Brief summary..."
                                    />
                                </div>

                                <div className="space-y-3 relative z-10">
                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Content</label>
                                    <textarea
                                        rows={8}
                                        value={activeLangTab === 'EN' ? formData.content : (formData.contentAm || '')}
                                        onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'content' : 'contentAm']: e.target.value })}
                                        className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-[15px] font-bold text-[#111111] leading-relaxed focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all resize-none ${activeLangTab === 'AM' ? 'Amharic-font text-lg' : ''}`}
                                        placeholder="Full content..."
                                    />
                                </div>

                                <div className="pt-2 relative z-10">
                                    <ImageUpload
                                        label="News Banner Image"
                                        value={formData.image || ''}
                                        onChange={(val) => setFormData({ ...formData, image: val })}
                                    />
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="p-6 border-t border-gray-100 bg-gray-50/50 shrink-0 flex justify-end">
                                <button onClick={() => setIsModalOpen(false)} className="px-8 py-3 rounded-xl font-black text-[10px] tracking-widest uppercase text-gray-500 hover:bg-gray-200 transition-all mr-4">
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveItem}
                                    className="bg-blue-600 text-white font-black text-[10px] tracking-widest px-8 py-3 rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all flex items-center uppercase"
                                >
                                    <Save className="h-4 w-4 mr-3" /> Save
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
                </AnimatePresence>,
                document.body
            )}

            {/* Delete Confirmation */}
            {createPortal(
                <AnimatePresence>
                    {isDeleting && (
                        <div className="fixed inset-0 z-[210] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-3xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative w-full max-w-md bg-white rounded-3xl p-12 text-center shadow-2xl border border-gray-100"
                        >
                            <div className="h-20 w-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner border border-red-100">
                                <AlertTriangle className="h-10 w-10" />
                            </div>
                            <h3 className="text-2xl font-black text-[#111111] uppercase tracking-tighter mb-4 italic">Delete News</h3>
                            <p className="text-gray-500 text-[10px] font-bold leading-relaxed mb-10 uppercase tracking-widest px-6">
                                This action will permanently remove this news record from the central feed.
                            </p>
                            <div className="flex flex-col gap-4">
                                <button
                                    onClick={() => handleDelete(isDeleting)}
                                    className="w-full py-5 bg-red-600 text-white rounded-2xl font-black text-[10px] tracking-[0.2em] uppercase btn-haptic shadow-xl shadow-red-500/20 hover:bg-red-700 transition-all"
                                >
                                    DELETE NEWS
                                </button>
                                <button
                                    onClick={() => setIsDeleting(null)}
                                    className="w-full py-5 bg-gray-50 text-gray-500 rounded-2xl font-black text-[10px] tracking-[0.2em] uppercase btn-haptic border border-gray-100 hover:bg-gray-100 transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
};

export default NewsManager;
