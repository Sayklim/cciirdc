import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, Save, Camera, Database, Image as ImageIcon, Shield, Activity, MapPin, Calendar } from 'lucide-react';
import { galleryService, type GalleryContent, type GalleryItem } from '../../services/galleryService';
import ImageUpload from '../common/ImageUpload';
import ContentWorkflowPanel from './ContentWorkflowPanel';
import StatusBadge from './StatusBadge';


const GalleryManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<GalleryContent | null>(null);
    const [activeSection, setActiveSection] = useState<'items' | 'header'>('items');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const [activeLangTab, setActiveLangTab] = useState<'EN' | 'AM'>('EN');
    const [isSaving, setIsSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState<Omit<GalleryItem, 'id'>>({
        title: '',
        titleAm: '',
        description: '',
        descriptionAm: '',
        date: '',
        category: 'EVENT',
        location: '',
        locationAm: '',
        imageUrl: ''
    });

    useEffect(() => {
        const fetchContent = async () => {
            const data = await galleryService.getGalleryContent({ admin: true });
            setContent(data);
        };
        fetchContent();
    }, []);

    const handleOpenModal = (item?: GalleryItem) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                title: item.title,
                titleAm: item.titleAm || '',
                description: item.description,
                descriptionAm: item.descriptionAm || '',
                date: item.date,
                category: item.category,
                location: item.location || '',
                locationAm: item.locationAm || '',
                imageUrl: item.imageUrl
            });
        } else {
            setEditingItem(null);
            setFormData({
                title: '',
                titleAm: '',
                description: '',
                descriptionAm: '',
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                category: 'EVENT',
                location: '',
                locationAm: '',
                imageUrl: ''
            });
        }
        setActiveLangTab('EN');
        setIsModalOpen(true);
    };

    const handleSaveItem = async () => {
        if (!content) return;
        try {
            if (editingItem) {
                await galleryService.updateGalleryItem(editingItem.id, formData);
            } else {
                const newItem = { ...formData, id: `GAL-${Date.now()}` } as GalleryItem;
                await galleryService.addGalleryItem(newItem);
            }
            const data = await galleryService.getGalleryContent({ admin: true });
            setContent(data);
            setIsModalOpen(false);
            toast.success("Saved successfully");
        } catch (error) {
            console.error("Failed to save gallery item", error);
            toast.error("Failed to save gallery item");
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
            await galleryService.updateGalleryHeader(content.header);
            setIsSaving(false);
            toast.success("Updated successfully");
        } catch (error) {
            console.error("Failed to update gallery header", error);
            toast.error("Failed to update gallery header");
            setIsSaving(false);
        }
    };

    const addCategory = () => {
        if (!content) return;
        const newCat = { id: `CAT-${Date.now()}`, label: 'New Category', labelAm: 'አዲስ ምድብ' };
        setContent({
            ...content,
            header: {
                ...content.header,
                categories: [...(content.header.categories || []), newCat]
            }
        });
    };

    const updateCategory = (id: string, field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            header: {
                ...content.header,
                categories: content.header.categories.map(c => c.id === id ? { ...c, [field]: value } : c)
            }
        });
    };

    const deleteCategory = (id: string) => {
        if (!content) return;
        setContent({
            ...content,
            header: {
                ...content.header,
                categories: content.header.categories.filter(c => c.id !== id)
            }
        });
    };

    const handleDelete = async (id: string) => {
        try {
            await galleryService.deleteGalleryItem(id);
            const data = await galleryService.getGalleryContent({ admin: true });
            setContent(data);
            setIsDeleting(null);
            toast.success("Deleted successfully");
        } catch (error) {
            console.error("Failed to delete gallery item", error);
            toast.error("Failed to delete gallery item");
        }
    };

    if (!content) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-black text-[#111111] tracking-tighter uppercase">Gallery Editor</h2>
                    <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-1">Content Editor</p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button onClick={() => setActiveSection('items')} className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeSection === 'items' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>Photos</button>
                        <button onClick={() => setActiveSection('header')} className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeSection === 'header' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>Page Header</button>
                    </div>
                    {!readOnly ? (
                        <div className="flex items-center gap-3">
                            <button onClick={handleSave} disabled={isSaving} className="flex items-center bg-white border border-gray-200 hover:border-blue-600 text-gray-600 hover:text-blue-600 px-5 py-2.5 rounded-2xl font-black text-[10px] tracking-widest gap-2 transition-all uppercase">
                                {isSaving ? <div className="h-3.5 w-3.5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                {isSaving ? 'Saving...' : 'Save Header'}
                            </button>
                            <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-black text-[10px] tracking-widest uppercase">
                                <Plus className="h-4 w-4 mr-2" /> Add Photo
                            </button>
                        </div>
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
                        className="bg-white p-10 rounded-3xl border border-gray-100 shadow-lg"
                    >
                    <div className="flex justify-between items-center bg-gray-50 p-5 rounded-2xl border border-gray-100 mb-6">
                        <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-widest">Page Header</h3>
                        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                            {['EN', 'AM'].map(l => (
                                <button
                                    key={l}
                                    onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                    className={`px-5 py-2 rounded-lg text-[9px] font-black transition-all ${activeLangTab === l ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>
                    </div>

                        <div className="grid grid-cols-1 gap-8">
                            <div className="space-y-4">
                                <label className="text-[11px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Display Title</label>
                                <input
                                    type="text"
                                    value={activeLangTab === 'EN' ? content.header.title : content.header.titleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'title' : 'titleAm', e.target.value)}
                                    className={`w-full bg-white border border-gray-100 rounded-[2rem] p-8 text-2xl font-black text-[#111111] leading-none focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>
                            <div className="space-y-4">
                                <label className="text-[11px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Subtitle</label>
                                <textarea
                                    rows={4}
                                    value={activeLangTab === 'EN' ? content.header.subtitle : content.header.subtitleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'subtitle' : 'subtitleAm', e.target.value)}
                                    className={`w-full bg-white border border-gray-100 rounded-[2.5rem] p-8 text-[15px] font-bold text-gray-600 leading-relaxed focus:ring-1 focus:ring-blue-600/30 outline-none transition-all resize-none italic ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>

                            <div className="pt-10 border-t border-gray-100">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-[11px] font-black text-[#111111] uppercase tracking-[0.3em] flex items-center">
                                        <Database className="h-5 w-5 mr-4 text-blue-600" /> Filter Categories
                                    </h3>
                                    <button
                                        onClick={addCategory}
                                        className="flex items-center space-x-3 px-6 py-3 bg-gray-50 text-[#111111] border border-gray-100 rounded-xl text-[10px] font-black tracking-widest hover:bg-white hover:shadow-lg transition-all uppercase"
                                    >
                                        <Plus className="h-4 w-4" /> <span>Add Category</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(content.header.categories || []).map((cat) => (
                                        <div key={cat.id} className="flex items-center space-x-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100 group hover:bg-white hover:shadow-lg transition-all">
                                            <div className="flex-grow grid grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    value={cat.label}
                                                    onChange={(e) => updateCategory(cat.id, 'label', e.target.value)}
                                                    className="bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[11px] font-black text-[#111111] outline-none"
                                                    placeholder="EN"
                                                />
                                                <input
                                                    type="text"
                                                    value={cat.labelAm}
                                                    onChange={(e) => updateCategory(cat.id, 'labelAm', e.target.value)}
                                                    className="bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[11px] font-black text-[#111111] Amharic-font outline-none"
                                                    placeholder="AM"
                                                />
                                            </div>
                                            <button
                                                onClick={() => deleteCategory(cat.id)}
                                                className="h-10 w-10 bg-white text-red-500 rounded-xl flex items-center justify-center hover:bg-red-50 transition-all border border-gray-100 shadow-sm"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="items"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-8"
                    >
                        {/* Summary Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            {[
                                { label: "Total Photos", value: content.items.length, icon: <Camera className="h-5 w-5" />, color: "text-blue-600" },
                                { label: "Categories", value: (content.header.categories || []).length, icon: <Database className="h-5 w-5" />, color: "text-indigo-600" },
                                { label: "Status", value: "Active", icon: <Shield className="h-5 w-5" />, color: "text-[#111111]" },
                                { label: "Uptime", value: "99.9%", icon: <Activity className="h-5 w-5" />, color: "text-blue-600" }
                            ].map((stat, i) => (
                                <div key={i} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl flex items-center space-x-5 group hover:border-blue-600/30 transition-all">
                                    <div className={`h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center ${stat.color} group-hover:bg-blue-600 group-hover:text-white transition-all`}>
                                        {stat.icon}
                                    </div>
                                    <div>
                                        <p className="text-[8px] font-black text-gray-400 tracking-[0.3em] uppercase mb-1">{stat.label}</p>
                                        <p className="font-black text-[#111111] text-lg tracking-tighter leading-none">{stat.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Gallery Table */}
                        <div className="bg-white rounded-[3rem] shadow-xl border border-gray-100 overflow-hidden relative">
                            <div className="absolute inset-0 pattern-technical-dot opacity-[0.01] pointer-events-none"></div>
                            <div className="overflow-x-auto relative z-10">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-gray-50 bg-gray-50/10">
                                            <th className="px-10 py-8 text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Title</th>
                                            <th className="px-8 py-8 text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Category</th>
                                            <th className="px-8 py-8 text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Timestamp</th>
                                            <th className="px-10 py-8 text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] text-right">Ops</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 text-[13px]">
                                        {content.items.map((item) => (
                                            <motion.tr
                                                key={item.id}
                                                layout
                                                className="hover:bg-gray-50/80 transition-all group cursor-pointer"
                                            >
                                                <td className="px-10 py-6">
                                                    <div className="flex items-center">
                                                        <div className="h-16 w-16 bg-gray-50 border border-gray-100 rounded-2xl mr-6 flex items-center justify-center group-hover:bg-blue-600 transition-all shadow-sm group-hover:shadow-blue-600/20 overflow-hidden">
                                                            {item.imageUrl ? (
                                                                <img src={item.imageUrl} className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform" />
                                                            ) : (
                                                                <ImageIcon className="h-6 w-6 text-gray-400 group-hover:text-white transition-all" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-black text-[#111111] tracking-tight uppercase group-hover:text-blue-600 transition-colors line-clamp-1 text-base">{item.title}</p>
                                                            <StatusBadge status={item.status} className="mt-1" />
                                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1.5 font-technical">{item.location || 'GLOBAL'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="inline-flex items-center px-4 py-2 rounded-xl text-[9px] font-black tracking-[0.2em] bg-white text-blue-600 border border-blue-50/50 uppercase shadow-sm">
                                                        {item.category}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-[11px] font-black text-gray-500 uppercase group-hover:text-[#111111] transition-colors">{item.date}</td>
                                                <td className="px-10 py-6 text-right">
                                                    <div className="flex items-center justify-end space-x-3">
                                                        <button
                                                            onClick={() => handleOpenModal(item)}
                                                            className="h-10 w-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-600 hover:shadow-xl transition-all"
                                                        >
                                                            <Edit2 className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setIsDeleting(item.id)}
                                                            className="h-10 w-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-500 hover:shadow-xl transition-all"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modal */}
            {createPortal(
                <AnimatePresence>
                    {isModalOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-gray-900/40 backdrop-blur-xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98, y: 20 }}
                            className="relative w-full max-w-5xl bg-white rounded-[3.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.2)] border border-gray-100 overflow-hidden"
                        >
                            <div className="flex h-[85vh]">
                                <div className="w-[35%] bg-[#111111] p-16 text-white flex flex-col justify-between relative overflow-hidden shrink-0">
                                    <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/20 blur-[100px]"></div>
                                    <div className="relative z-10">
                                        <div className="text-[11px] font-black text-blue-500 tracking-[0.5em] uppercase mb-12 flex items-center">
                                            <div className="h-1 w-8 bg-blue-600 mr-4"></div> Gallery Entry
                                        </div>
                                        <h3 className="text-4xl font-black tracking-tighter uppercase leading-[0.85] italic mb-10">{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
                                        <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md self-start inline-flex">
                                            {['EN', 'AM'].map(l => (
                                                <button
                                                    key={l}
                                                    onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black transition-all ${activeLangTab === l ? 'bg-white text-[#111111] shadow-xl' : 'text-white/40 hover:text-white'}`}
                                                >
                                                    {l}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="relative z-10 text-[10px] font-bold text-gray-500 leading-relaxed uppercase tracking-[0.3em] mt-auto">
                                        
                                    </div>
                                </div>

                                <div className="w-[65%] p-16 overflow-y-auto space-y-10 custom-scrollbar relative">
                                <ContentWorkflowPanel entity="gallery" id={editingItem?.id} status={formData.status} onStatusChange={(status) => setFormData({ ...formData, status })} />
                                    <div className="absolute inset-x-0 h-24 top-0 bg-gradient-to-b from-white to-transparent pointer-events-none z-10"></div>
                                    <div className="flex justify-end relative z-20">
                                        <button onClick={() => setIsModalOpen(false)} className="h-12 w-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-[#111111] hover:bg-white transition-all shadow-sm"><X className="h-6 w-6" /></button>
                                    </div>

                                    <div className="space-y-4 relative z-0">
                                        <label className="text-[11px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Title</label>
                                        <input
                                            type="text"
                                            value={activeLangTab === 'EN' ? formData.title : (formData.titleAm || '')}
                                            onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'title' : 'titleAm']: e.target.value })}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-[1.5rem] px-8 py-5 text-lg font-black text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                            placeholder="Enter asset title..."
                                        />
                                    </div>

                                    <div className="space-y-4 relative z-0">
                                        <label className="text-[11px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Description</label>
                                        <textarea
                                            rows={3}
                                            value={activeLangTab === 'EN' ? formData.description : (formData.descriptionAm || '')}
                                            onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'description' : 'descriptionAm']: e.target.value })}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-[1.5rem] px-8 py-5 text-sm font-bold text-gray-600 focus:ring-1 focus:ring-blue-600/30 outline-none transition-all resize-none ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                            placeholder="Provide detailed context..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-10">
                                        <div className="space-y-4">
                                            <label className="text-[11px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Category</label>
                                            <div className="relative">
                                                <select
                                                    value={formData.category}
                                                    onChange={(e) => setFormData({ ...formData, category: e.target.value as GalleryItem['category'] })}
                                                    className="w-full bg-gray-50 border border-gray-100 rounded-[1.5rem] px-8 py-5 text-sm font-black text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all appearance-none font-technical"
                                                >
                                                    {(content.header.categories || []).map(t => (
                                                        <option key={t.id} value={t.id}>{t.label}</option>
                                                    ))}
                                                </select>
                                                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                                    <Database className="h-4 w-4" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[11px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Timestamp</label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={formData.date}
                                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                    className="w-full bg-gray-50 border border-gray-100 rounded-[1.5rem] px-8 py-5 text-sm font-black text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all font-technical"
                                                    placeholder="e.g. May 15, 2025"
                                                />
                                                <Calendar className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[11px] font-black text-gray-400 tracking-[0.3em] uppercase ml-1">Location</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={activeLangTab === 'EN' ? formData.location : (formData.locationAm || '')}
                                                onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'location' : 'locationAm']: e.target.value })}
                                                className={`w-full bg-gray-50 border border-gray-100 rounded-[1.5rem] px-8 py-5 text-sm font-black text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                                placeholder="Enter site location..."
                                            />
                                            <MapPin className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    <ImageUpload
                                        label="Image"
                                        value={formData.imageUrl}
                                        onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                                        className="w-full"
                                    />

                                    <div className="pt-10 flex justify-end relative z-0">
                                        <button
                                            onClick={handleSaveItem}
                                            className="bg-[#111111] text-white font-black text-[11px] tracking-[0.4em] px-12 py-5 rounded-[1.5rem] shadow-2xl hover:bg-blue-600 transition-all flex items-center uppercase group"
                                        >
                                            <Save className="h-5 w-5 mr-5 group-hover:scale-125 transition-transform" /> Save
                                        </button>
                                    </div>
                                    <div className="absolute inset-x-0 h-24 bottom-0 bg-gradient-to-t from-white to-transparent pointer-events-none z-10"></div>
                                </div>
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
                    <div className="fixed inset-0 z-[210] flex items-center justify-center p-6 bg-gray-900/60 backdrop-blur-2xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 30 }}
                            className="relative w-full max-w-md bg-white rounded-[3rem] p-16 text-center shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] border border-gray-100"
                        >
                            <div className="h-24 w-24 bg-red-50 text-red-500 rounded-[2rem] flex items-center justify-center mx-auto mb-10 shadow-inner">
                                <Trash2 className="h-10 w-10" />
                            </div>
                            <h3 className="text-2xl font-black text-[#111111] uppercase tracking-tighter mb-6 italic leading-none">Delete Item</h3>
                            <p className="text-gray-500 text-[11px] font-bold leading-relaxed mb-12 uppercase tracking-[0.2em] px-4">
                                This action cannot be undone. The item will be permanently deleted.
                            </p>
                            <div className="flex flex-col gap-4">
                                <button
                                    onClick={() => handleDelete(isDeleting)}
                                    className="w-full py-6 bg-red-600 text-white rounded-[1.5rem] font-black text-[11px] tracking-[0.3em] uppercase hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 font-technical"
                                >
                                    Confirm Delete
                                </button>
                                <button
                                    onClick={() => setIsDeleting(null)}
                                    className="w-full py-6 bg-gray-50 text-gray-400 rounded-[1.5rem] font-black text-[11px] tracking-[0.3em] uppercase hover:bg-white hover:text-[#111111] border border-gray-100 transition-all font-technical"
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

export default GalleryManager;
