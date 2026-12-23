import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Edit2, Trash2, Save,
    Layout, Activity, Shield
} from 'lucide-react';
import { newsService, type NewsContent } from '../../services/newsService';
import { type NewsItem } from '../../data/newsData';
import ImageUpload from '../common/ImageUpload';
import ContentWorkflowPanel from './ContentWorkflowPanel';
import StatusBadge from './StatusBadge';
import LangTabs from './LangTabs';
import Dialog from '../ui/Dialog';
import ConfirmDialog from '../ui/ConfirmDialog';
import Button from '../ui/Button';
import { TextField, TextAreaField, SelectField } from '../ui/Field';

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
                    <h2 className="text-2xl font-bold text-[#111111] tracking-tight">News Editor</h2>
                    <p className="text-xs font-bold text-slate-600 mt-1 flex items-center gap-2">
                        <Activity className="h-3 w-3 text-blue-600" /> Content Editor
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Section Tabs */}
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button
                            onClick={() => setActiveSection('items')}
                            className={`px-5 py-2 rounded-xl text-xs font-bold  transition-all  ${activeSection === 'items' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}
                        >
                            Articles
                        </button>
                        <button
                            onClick={() => setActiveSection('header')}
                            className={`px-5 py-2 rounded-xl text-xs font-bold  transition-all  ${activeSection === 'header' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}
                        >
                            Page Header
                        </button>
                    </div>
                    {!readOnly ? (
                        <>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="bg-white border border-gray-200 hover:border-blue-600 text-gray-600 hover:text-blue-600 px-5 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all"
                            >
                                {isSaving ? <div className="h-3.5 w-3.5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                {isSaving ? 'Saving...' : 'Save Header'}
                            </button>
                            <button
                                onClick={() => handleOpenModal()}
                                className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-bold text-xs"
                            >
                                <Plus className="h-4 w-4 mr-2" /> Add Article
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-2 bg-gray-50 text-slate-600 px-6 py-3 rounded-2xl border border-gray-100 font-bold text-xs">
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
                            <h3 className="text-xs font-bold text-slate-600 flex items-center">
                                <Layout className="h-4 w-4 mr-4" /> Page Header Metadata
                            </h3>
                            <div className="flex bg-white border border-gray-100 p-1.5 rounded-xl shadow-sm">
                                {['EN', 'AM'].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                        className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${activeLangTab === l ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-gray-600'}`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-10 relative z-10">
                            <div className="space-y-4">
                                <label className="text-xs font-bold text-slate-600 ml-1">Display Title</label>
                                <input aria-label="Display Title"
                                    type="text"
                                    value={activeLangTab === 'EN' ? content.header.title : content.header.titleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'title' : 'titleAm', e.target.value)}
                                    className={`w-full bg-gray-50 border border-transparent rounded-2xl p-6 text-xl font-bold text-[#111111] focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>
                            <div className="space-y-4">
                                <label className="text-xs font-bold text-slate-600 ml-1">Executive Summary</label>
                                <textarea aria-label="Executive Summary"
                                    rows={4}
                                    value={activeLangTab === 'EN' ? content.header.subtitle : content.header.subtitleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'subtitle' : 'subtitleAm', e.target.value)}
                                    className={`w-full bg-gray-50 border border-transparent rounded-2xl p-8 text-base font-bold text-slate-600 leading-relaxed focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all resize-none italic ${activeLangTab === 'AM' ? 'Amharic-font text-base' : ''}`}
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
                                    <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-xs font-bold text-[#111111] font-technical">
                                        <span className="text-blue-600 bg-blue-50/50 px-3 py-1 rounded-full">{item.id}</span>
                                        <StatusBadge status={item.status} />
                                        <span className="text-slate-600">{item.date}</span>
                                        <span className="bg-gray-50 border border-gray-100 px-3 py-1 rounded-full text-slate-600">{item.category}</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-[#111111] tracking-tight line-clamp-1 Amharic-font">{item.title}</h3>
                                    <p className="text-sm text-slate-600 font-bold line-clamp-1 Amharic-font leading-relaxed">{item.excerpt}</p>
                                </div>
                                <div className="flex items-center space-x-3 pr-4">
                                    <button
                                        onClick={() => handleOpenModal(item)}
                                        aria-label={`Edit ${item.title}`}
                                        className="h-12 w-12 rounded-2xl bg-gray-50 text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xl transition-all flex items-center justify-center btn-haptic border border-gray-100 shadow-sm"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => setIsDeleting(item.id)}
                                        aria-label={`Delete ${item.title}`}
                                        className="h-12 w-12 rounded-2xl bg-gray-50 text-slate-600 hover:text-red-500 hover:bg-white hover:shadow-xl transition-all flex items-center justify-center btn-haptic border border-gray-100 shadow-sm"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </AnimatePresence>

            <Dialog
                open={isModalOpen}
                size="lg"
                title={editingItem ? 'Edit news' : 'Add news'}
                onClose={() => setIsModalOpen(false)}
                closeOnBackdrop={false}
                headerExtra={<LangTabs value={activeLangTab} onChange={setActiveLangTab} />}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveItem} loading={isSaving}><Save className="h-4 w-4" aria-hidden="true" /> Save</Button>
                    </>
                }
            >
                <div className="space-y-6">
                    <ContentWorkflowPanel entity="news" id={editingItem?.id} status={formData.status} onStatusChange={(status) => setFormData({ ...formData, status })} />

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <TextField
                            label={activeLangTab === 'EN' ? 'Title (English)' : 'Title (Amharic)'}
                            lang={activeLangTab === 'AM' ? 'am' : 'en'}
                            value={activeLangTab === 'EN' ? formData.title : (formData.titleAm || '')}
                            onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'title' : 'titleAm']: e.target.value })}
                            placeholder="Enter the news title"
                        />
                        <SelectField
                            label="Category"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        >
                            {['Quality', 'R&D', 'Innovation', 'Fiber Research', 'Apparel', 'Sustainability', 'Workshop', 'Survey', 'Market Access', 'General'].map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </SelectField>
                    </div>

                    <TextField
                        label="Date"
                        hint="Shown as written, for example Mar 01, 2026"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />

                    <TextAreaField
                        label={activeLangTab === 'EN' ? 'Summary (English)' : 'Summary (Amharic)'}
                        lang={activeLangTab === 'AM' ? 'am' : 'en'}
                        rows={2}
                        value={activeLangTab === 'EN' ? formData.excerpt : (formData.excerptAm || '')}
                        onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'excerpt' : 'excerptAm']: e.target.value })}
                        placeholder="One or two sentences"
                    />

                    <TextAreaField
                        label={activeLangTab === 'EN' ? 'Content (English)' : 'Content (Amharic)'}
                        lang={activeLangTab === 'AM' ? 'am' : 'en'}
                        rows={8}
                        value={activeLangTab === 'EN' ? formData.content : (formData.contentAm || '')}
                        onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'content' : 'contentAm']: e.target.value })}
                        placeholder="Full article text. Leave a blank line between paragraphs."
                    />

                    <ImageUpload
                        label="News banner image"
                        value={formData.image || ''}
                        onChange={(val) => setFormData({ ...formData, image: val })}
                    />
                </div>
            </Dialog>

            <ConfirmDialog
                open={!!isDeleting}
                danger
                title="Delete news item?"
                message="This permanently removes the news item from the website. It cannot be undone here."
                confirmLabel="Delete"
                onConfirm={() => isDeleting && handleDelete(isDeleting)}
                onCancel={() => setIsDeleting(null)}
            />
        </div>
    );
};

export default NewsManager;
