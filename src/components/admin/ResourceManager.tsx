import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, FileText, Database, HardDrive, Shield } from 'lucide-react';
import { resourceService, type ResourceContent } from '../../services/resourceService';
import { type ResourceItem } from '../../data/resourceData';
import FileUpload from '../common/FileUpload';
import ContentWorkflowPanel from './ContentWorkflowPanel';
import StatusBadge from './StatusBadge';
import LangTabs from './LangTabs';
import Dialog from '../ui/Dialog';
import ConfirmDialog from '../ui/ConfirmDialog';
import Button from '../ui/Button';
import { TextField, SelectField } from '../ui/Field';

const ResourceManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<ResourceContent | null>(null);
    const [activeSection, setActiveSection] = useState<'items' | 'header'>('items');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<ResourceItem | null>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const [activeLangTab, setActiveLangTab] = useState<'EN' | 'AM'>('EN');
    const [isSaving, setIsSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState<Omit<ResourceItem, 'id'>>({
        title: '',
        titleAm: '',
        type: 'ANNUAL',
        size: '',
        date: '',
        url: '#'
    });

    useEffect(() => {
        const fetchContent = async () => {
            const data = await resourceService.getResourceContent({ admin: true });
            setContent(data);
        };
        fetchContent();
    }, []);

    const handleOpenModal = (item?: ResourceItem) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                title: item.title,
                titleAm: item.titleAm || '',
                type: item.type,
                size: item.size,
                date: item.date,
                url: item.url
            });
        } else {
            setEditingItem(null);
            setFormData({
                title: '',
                titleAm: '',
                type: 'ANNUAL',
                size: '',
                date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                url: '#'
            });
        }
        setActiveLangTab('EN');
        setIsModalOpen(true);
    };

    const handleSaveItem = async () => {
        if (!content) return;
        try {
            if (editingItem) {
                await resourceService.updateResource(editingItem.id, formData);
            } else {
                await resourceService.addResource(formData);
            }
            const data = await resourceService.getResourceContent({ admin: true });
            setContent(data);
            setIsModalOpen(false);
            toast.success("Saved successfully");
        } catch (error) {
            console.error("Failed to save resource", error);
            toast.error("Failed to save resource");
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
            await resourceService.updateResourceHeader(content.header);
            setIsSaving(false);
            toast.success("Updated successfully");
        } catch (error) {
            console.error("Failed to update resource header", error);
            toast.error("Failed to update resource header");
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await resourceService.deleteResource(id);
            const data = await resourceService.getResourceContent({ admin: true });
            setContent(data);
            setIsDeleting(null);
            toast.success("Deleted successfully");
        } catch (error) {
            console.error("Failed to delete resource", error);
            toast.error("Failed to delete resource");
        }
    };

    if (!content) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-bold text-[#111111] tracking-tight">Downloads Editor</h2>
                    <p className="text-xs font-bold text-slate-600 mt-1">Content Editor</p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button onClick={() => setActiveSection('items')} className={`px-5 py-2 rounded-xl text-xs font-bold  transition-all  ${activeSection === 'items' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}>Files</button>
                        <button onClick={() => setActiveSection('header')} className={`px-5 py-2 rounded-xl text-xs font-bold  transition-all  ${activeSection === 'header' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}>Page Header</button>
                    </div>
                    {!readOnly ? (
                        <div className="flex items-center gap-3">
                            <button onClick={handleSave} disabled={isSaving} className="flex items-center bg-white border border-gray-200 hover:border-blue-600 text-gray-600 hover:text-blue-600 px-5 py-2.5 rounded-2xl font-bold text-xs gap-2 transition-all">
                                {isSaving ? <div className="h-3.5 w-3.5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                {isSaving ? 'Saving...' : 'Save Header'}
                            </button>
                            <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-bold text-xs">
                                <Plus className="h-4 w-4 mr-2" /> Add File
                            </button>
                        </div>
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
                        className="bg-white p-10 rounded-3xl border border-gray-100 shadow-lg">
                    <div className="flex justify-between items-center bg-gray-50 p-5 rounded-2xl border border-gray-100 mb-6">
                        <h3 className="text-xs font-bold text-slate-600">Page Header</h3>
                            <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                                {['EN', 'AM'].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                        className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${activeLangTab === l ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:text-gray-600'}`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-10 mt-10 relative z-10">
                            <div className="space-y-4">
                                <label className="text-xs font-bold text-slate-600 ml-1">Display Title</label>
                                <input aria-label="Display Title"
                                    type="text"
                                    value={activeLangTab === 'EN' ? content.header.title : content.header.titleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'title' : 'titleAm', e.target.value)}
                                    className={`w-full bg-white border border-gray-100 rounded-2xl p-8 text-2xl font-bold text-[#111111] leading-none focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>
                            <div className="space-y-4">
                                <label className="text-xs font-bold text-slate-600 ml-1">Subtitle</label>
                                <textarea aria-label="Subtitle"
                                    rows={4}
                                    value={activeLangTab === 'EN' ? content.header.subtitle : content.header.subtitleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'subtitle' : 'subtitleAm', e.target.value)}
                                    className={`w-full bg-white border border-gray-100 rounded-2xl p-8 text-base font-bold text-gray-600 leading-relaxed focus:ring-1 focus:ring-blue-600/30 outline-none transition-all resize-none italic ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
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
                        {/* Quick Stats Overlay */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            {[
                                { label: "Total Files", value: content.items.length, icon: <FileText className="h-5 w-5" />, color: "text-blue-600" },
                                { label: "Avg Size", value: "3.2 MB", icon: <HardDrive className="h-5 w-5" />, color: "text-indigo-600" },
                                { label: "Security", value: "AES-256", icon: <Shield className="h-5 w-5" />, color: "text-[#111111]" },
                                { label: "Verified", value: "6/6", icon: <Database className="h-5 w-5" />, color: "text-blue-600" }
                            ].map((stat, i) => (
                                <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl flex items-center space-x-5 group hover:border-blue-600/30 transition-all">
                                    <div className={`h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center ${stat.color} group-hover:bg-blue-600 group-hover:text-white transition-all`}>
                                        {stat.icon}
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-600 mb-1">{stat.label}</p>
                                        <p className="font-bold text-[#111111] text-lg tracking-tight leading-none">{stat.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Resource Table */}
                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
                            <div className="absolute inset-0 pattern-technical-dot opacity-[0.01] pointer-events-none"></div>
                            <div className="overflow-x-auto relative z-10">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-gray-50 bg-gray-50/10">
                                            <th className="px-10 py-8 text-xs font-bold text-slate-600">File Name</th>
                                            <th className="px-8 py-8 text-xs font-bold text-slate-600">Category</th>
                                            <th className="px-8 py-8 text-xs font-bold text-slate-600">Size</th>
                                            <th className="px-10 py-8 text-xs font-bold text-slate-600 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 text-sm">
                                        {content.items.map((res) => (
                                            <motion.tr
                                                key={res.id}
                                                layout
                                                className="hover:bg-gray-50/80 transition-all group cursor-pointer"
                                            >
                                                <td className="px-10 py-6">
                                                    <div className="flex items-center">
                                                        <div className="h-14 w-14 bg-gray-50 border border-gray-100 rounded-2xl mr-6 flex items-center justify-center group-hover:bg-blue-600 transition-all shadow-sm group-hover:shadow-blue-600/20">
                                                            <FileText className="h-6 w-6 text-slate-600 group-hover:text-white transition-all" />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-[#111111] tracking-tight group-hover:text-blue-600 transition-colors line-clamp-1 text-base">{res.title}</p>
                                                            <StatusBadge status={res.status} className="mt-1" />
                                                            <p className="text-xs font-bold text-slate-600 mt-1.5 font-technical">{res.date}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-white text-blue-600 border border-blue-50/50 shadow-sm">
                                                        {res.type}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-xs font-bold text-slate-600 group-hover:text-[#111111] transition-colors">{res.size}</td>
                                                <td className="px-10 py-6 text-right">
                                                    <div className="flex items-center justify-end space-x-3">
                                                        <button
                                                            onClick={() => handleOpenModal(res)}
                                                            aria-label={`Edit ${res.title}`}
                                                            className="h-10 w-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:border-blue-600 hover:shadow-xl transition-all"
                                                        >
                                                            <Edit2 className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setIsDeleting(res.id)}
                                                            aria-label={`Delete ${res.title}`}
                                                            className="h-10 w-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-slate-600 hover:text-red-500 hover:border-red-500 hover:shadow-xl transition-all"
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

            <Dialog
                open={isModalOpen}
                size="lg"
                title={editingItem ? 'Edit file' : 'Add file'}
                onClose={() => setIsModalOpen(false)}
                closeOnBackdrop={false}
                headerExtra={<LangTabs value={activeLangTab} onChange={setActiveLangTab} />}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveItem}><Save className="h-4 w-4" aria-hidden="true" /> Save</Button>
                    </>
                }
            >
                <div className="space-y-6">
                    <ContentWorkflowPanel entity="resources" id={editingItem?.id} status={formData.status} onStatusChange={(status) => setFormData({ ...formData, status })} />

                    <TextField
                        label={activeLangTab === 'EN' ? 'File name (English)' : 'File name (Amharic)'}
                        lang={activeLangTab === 'AM' ? 'am' : 'en'}
                        value={activeLangTab === 'EN' ? formData.title : (formData.titleAm || '')}
                        onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'title' : 'titleAm']: e.target.value })}
                        placeholder="Report title or ID"
                    />

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <SelectField
                            label="Category"
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        >
                            {['ANNUAL', 'PROTOCOL', 'RESEARCH', 'POLICY', 'GUIDE', 'TECH-SPEC'].map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </SelectField>
                        <TextField
                            label="Date"
                            hint="Shown as written, for example FEB 2026"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        />
                    </div>

                    <FileUpload
                        label="Upload file"
                        value={formData.url !== '#' ? formData.url : ''}
                        onChange={(url, _name, size) => setFormData({
                            ...formData,
                            url: url || '#',
                            size: size || formData.size
                        })}
                    />
                    <p className="text-sm text-slate-600">Changes appear on the public Resources page after saving (and after approval, if your role needs it).</p>
                </div>
            </Dialog>

            <ConfirmDialog
                open={!!isDeleting}
                danger
                title="Delete file?"
                message="This permanently removes the file record from the Resources page. It cannot be undone here."
                confirmLabel="Delete"
                onConfirm={() => isDeleting && handleDelete(isDeleting)}
                onCancel={() => setIsDeleting(null)}
            />
        </div>
    );
};

export default ResourceManager;
