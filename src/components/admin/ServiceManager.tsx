import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Edit2, Trash2, X, Save,
    Layout, Settings, Activity,
    Zap, ShieldCheck, Microscope, Shield, ChevronRight
} from 'lucide-react';
import { serviceService, type ServiceItemWithMedia, type ServiceContent } from '../../services/serviceService';
import ImageUploader from '../common/ImageUpload';
import ContentWorkflowPanel from './ContentWorkflowPanel';
import StatusBadge from './StatusBadge';

const ServiceManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<ServiceContent | null>(null);
    const [activeSection, setActiveSection] = useState<'items' | 'header'>('items');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<ServiceItemWithMedia | null>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const [activeLangTab, setActiveLangTab] = useState<'EN' | 'AM'>('EN');
    const [isSaving, setIsSaving] = useState(false);

    // Form states
    const [formData, setFormData] = useState<Partial<ServiceItemWithMedia>>({
        title: '',
        titleAm: '',
        description: '',
        descriptionAm: '',
        tag: 'Technical',
        category: 'General',
        details: '',
        detailsAm: '',
        imageUrl: ''
    });

    useEffect(() => {
        const fetchContent = async () => {
            const data = await serviceService.getServiceContent({ admin: true });
            setContent(data);
        };
        fetchContent();
    }, []);

    const getIcon = (tag: string) => {
        switch (tag) {
            case 'R&D': return <Microscope className="h-4 w-4" />;
            case 'Technical': return <Settings className="h-4 w-4" />;
            case 'Capacity': return <Zap className="h-4 w-4" />;
            case 'Support': return <ShieldCheck className="h-4 w-4" />;
            default: return <Activity className="h-4 w-4" />;
        }
    };

    const handleOpenModal = (item: ServiceItemWithMedia | null = null) => {
        if (item) {
            setEditingItem(item);
            setFormData(item);
        } else {
            setEditingItem(null);
            setFormData({
                title: '',
                titleAm: '',
                description: '',
                descriptionAm: '',
                tag: 'Technical',
                category: 'General',
                details: '',
                detailsAm: '',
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
                await serviceService.updateService(editingItem.id, formData);
            } else {
                await serviceService.addService(formData as Omit<ServiceItemWithMedia, 'id'>);
            }
            const updatedContent = await serviceService.getServiceContent({ admin: true });
            setContent(updatedContent);
            setIsModalOpen(false);
            toast.success("Saved successfully");
        } catch (error) {
            console.error("Failed to save service", error);
            toast.error("Failed to save service");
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
            await serviceService.updateServiceHeader(content.header);
            setIsSaving(false);
            toast.success("Updated successfully");
        } catch (error) {
            console.error("Failed to update header", error);
            toast.error("Failed to update header");
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await serviceService.deleteService(id);
            const data = await serviceService.getServiceContent({ admin: true });
            setContent(data);
            setIsDeleting(null);
            toast.success("Deleted successfully");
        } catch (error) {
            console.error("Failed to delete service", error);
            toast.error("Failed to delete service");
        }
    };

    if (!content) return null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-black text-[#111111] tracking-tighter uppercase">Services Editor</h2>
                    <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-1">Content Editor</p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button onClick={() => setActiveSection('items')} className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeSection === 'items' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>Services</button>
                        <button onClick={() => setActiveSection('header')} className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeSection === 'header' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>Page Header</button>
                    </div>
                    {!readOnly ? (
                        <div className="flex items-center gap-3">
                            <button onClick={handleSave} disabled={isSaving} className="flex items-center bg-white border border-gray-200 hover:border-blue-600 text-gray-600 hover:text-blue-600 px-5 py-2.5 rounded-2xl font-black text-[10px] tracking-widest gap-2 transition-all uppercase">
                                {isSaving ? <div className="h-3.5 w-3.5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                {isSaving ? 'Saving...' : 'Save Header'}
                            </button>
                            <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-black text-[10px] tracking-widest uppercase">
                                <Plus className="h-4 w-4 mr-2" /> Add Service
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
                        className="bg-white p-12 rounded-3xl border border-slate-100 shadow-xl relative overflow-hidden"
                    >
                                                <div className="flex justify-between items-center bg-slate-50 p-8 rounded-3xl border border-slate-100 relative z-10 mb-12">
                            <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-[0.4em] flex items-center">
                                <Layout className="h-4 w-4 mr-4" /> Page Header Metadata
                            </h3>
                            <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100">
                                {['EN', 'AM'].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                        className={`px-6 py-2 rounded-lg text-[10px] font-black transition-all ${activeLangTab === l ? 'bg-[#111111] text-white' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-8">
                            <div className="space-y-6">
                                <label className="text-[11px] font-black text-slate-400 tracking-[0.4em] uppercase ml-1">Display Title</label>
                                <input
                                    type="text"
                                    value={activeLangTab === 'EN' ? content.header.title : content.header.titleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'title' : 'titleAm', e.target.value)}
                                    className={`w-full bg-slate-50 border border-slate-100 rounded-2xl p-8 text-3xl font-black text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>
                            <div className="space-y-6">
                                <label className="text-[11px] font-black text-slate-400 tracking-[0.4em] uppercase ml-1">Subtitle</label>
                                <textarea
                                    rows={4}
                                    value={activeLangTab === 'EN' ? content.header.subtitle : content.header.subtitleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'subtitle' : 'subtitleAm', e.target.value)}
                                    className={`w-full bg-slate-50 border border-slate-100 rounded-2xl p-8 text-base font-bold text-slate-600 leading-relaxed focus:ring-1 focus:ring-blue-600/30 outline-none transition-all resize-none ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {content.items.map((service) => (
                            <motion.div
                                key={service.id}
                                layout
                                className="group bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 relative overflow-hidden flex flex-col justify-between"
                            >
                                <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/[0.03] blur-[100px] group-hover:bg-blue-500/[0.08] transition-all pointer-events-none"></div>

                                <div className="relative z-10 flex flex-col justify-between h-full">
                                    <div>
                                        {/* Image Preview */}
                                        <div className="h-40 w-full bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all duration-700 overflow-hidden border border-slate-100 mb-8">
                                            {service.imageUrl ? (
                                                <img src={service.imageUrl} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                                            ) : (
                                                <div className="scale-150 opacity-10 group-hover:opacity-100 transition-all">{getIcon(service.tag)}</div>
                                            )}
                                        </div>

                                        <div className="mb-2"><StatusBadge status={service.status} /></div>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="text-[10px] font-black text-blue-500 tracking-[0.4em] uppercase line-clamp-1">{service.category}</div>
                                            <div className="flex space-x-2 -mt-1">
                                                <button
                                                    onClick={() => handleOpenModal(service)}
                                                    className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-slate-400 hover:text-blue-600 hover:shadow-lg transition-all border border-slate-100 shadow-sm"
                                                >
                                                    <Edit2 className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => setIsDeleting(service.id)}
                                                    className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-slate-400 hover:text-red-500 hover:shadow-lg transition-all border border-slate-100 shadow-sm"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <h3 className="text-xl font-black mb-3 text-slate-900 uppercase tracking-tighter line-clamp-1 leading-none group-hover:text-blue-600 transition-colors uppercase">{service.title}</h3>
                                        <p className="text-slate-400 font-bold text-[12px] leading-relaxed mb-8 line-clamp-2 opacity-80">
                                            {service.description}
                                        </p>
                                    </div>

                                    <div className="pt-6 border-t border-slate-50">
                                        <div className="flex items-center space-x-4 text-[9px] font-black text-slate-300 tracking-[0.3em] uppercase font-technical">
                                            <div className="h-1.5 w-1.5 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.5)]"></div>
                                            <span>{service.tag}</span>
                                        </div>
                                    </div>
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
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-[#0a0a0a]/80 backdrop-blur-2xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98, y: 10 }}
                            className="relative w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden"
                        >
                            <div className="flex h-[88vh]">
                                {/* Sidebar Info */}
                                <div className="w-[32%] bg-[#0a0a0a] p-16 text-white flex flex-col justify-between relative overflow-hidden shrink-0">
                                    <div className="absolute top-0 right-0 w-96 h-96 bg-[#c5a059]/10 blur-[120px]"></div>
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-4 mb-12">
                                            <div className="h-12 w-12 bg-[#c5a059] rounded-2xl flex items-center justify-center text-[#0a0a0a]">
                                                <Settings className="h-6 w-6" />
                                            </div>
                                            <div className="text-[10px] font-black text-[#c5a059] tracking-[0.5em] uppercase font-technical italic">Protocol_v2.0</div>
                                        </div>
                                        
                                        <h3 className="text-4xl font-black tracking-tighter uppercase leading-[0.85] italic opacity-95 mb-8">
                                            {editingItem ? 'Revise Institutional Asset' : 'Register New Capability'}
                                        </h3>
                                        <p className="text-sm text-white/40 font-medium leading-relaxed mb-12 italic">
                                            Configure technical specifications and narrative descriptors for this industrial service node.
                                        </p>

                                        <div className="flex bg-white/5 p-2 rounded-2xl backdrop-blur-3xl border border-white/10 self-start inline-flex">
                                            {['EN', 'AM'].map(l => (
                                                <button
                                                    key={l}
                                                    onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                                    className={`px-8 py-3 rounded-xl text-[10px] font-black transition-all ${activeLangTab === l ? 'bg-[#c5a059] text-[#0a0a0a] shadow-xl' : 'text-white/30 hover:text-white/60'}`}
                                                >
                                                    {l}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div className="relative z-10 p-8 rounded-2xl bg-white/5 border border-white/5 font-technical">
                                        <div className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] mb-4 flex items-center justify-between">
                                            <span>Encryption_Active</span>
                                            <ShieldCheck className="h-3 w-3 text-green-500" />
                                        </div>
                                        <div className="text-[10px] text-white/50 leading-relaxed font-bold uppercase italic">
                                            System_ID: {formData.id || 'SRV_PENDING'}
                                        </div>
                                    </div>
                                </div>

                                {/* Form Area */}
                                <div className="w-[68%] p-16 overflow-y-auto space-y-16 custom-scrollbar bg-gray-50/30">
                                <ContentWorkflowPanel entity="services" id={editingItem?.id} status={formData.status} onStatusChange={(status) => setFormData({ ...formData, status })} />
                                    <div className="flex justify-between items-center pb-8 border-b border-gray-100">
                                        <div className="flex items-center gap-4">
                                            <Layout className="h-5 w-5 text-gray-400" />
                                            <span className="font-technical text-[10px] font-black text-gray-400 uppercase tracking-widest italic">Core_Descriptor_Matrix</span>
                                        </div>
                                        <button onClick={() => setIsModalOpen(false)} className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-gray-400 hover:text-[#0a0a0a] hover:shadow-xl transition-all border border-gray-100 shadow-sm group">
                                            <X className="h-6 w-6 group-hover:rotate-90 transition-transform" />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-gray-400 tracking-[0.4em] uppercase ml-1 italic font-technical">Display_Title</label>
                                            <input
                                                type="text"
                                                value={activeLangTab === 'EN' ? formData.title : (formData.titleAm || '')}
                                                onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'title' : 'titleAm']: e.target.value })}
                                                className={`w-full bg-white border border-gray-100 rounded-2xl px-8 py-5 text-base font-black text-[#0a0a0a] focus:ring-2 focus:ring-[#003366]/10 focus:border-[#003366] transition-all outline-none shadow-sm ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                                placeholder="e.g. Chemical Engineering Audit"
                                            />
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-gray-400 tracking-[0.4em] uppercase ml-1 italic font-technical">Operational_Tag</label>
                                            <div className="relative">
                                                <select
                                                    value={formData.tag}
                                                    onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                                                    className="w-full bg-white border border-gray-100 rounded-2xl px-8 py-5 text-sm font-black text-[#0a0a0a] focus:ring-2 focus:ring-[#003366]/10 focus:border-[#003366] transition-all appearance-none outline-none shadow-sm uppercase tracking-widest italic"
                                                >
                                                    {['R&D', 'Technical', 'Capacity', 'Support'].map(t => (
                                                        <option key={t} value={t}>{t}_PROTO</option>
                                                    ))}
                                                </select>
                                                <ChevronRight className="absolute right-8 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none rotate-90" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-gray-400 tracking-[0.4em] uppercase ml-1 italic font-technical">System_Classification</label>
                                        <input
                                            type="text"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full bg-white border border-gray-100 rounded-2xl px-8 py-5 text-sm font-black text-[#003366] focus:ring-2 focus:ring-[#003366]/10 focus:border-[#003366] transition-all uppercase tracking-[0.3em] outline-none shadow-sm font-technical"
                                            placeholder="LEVEL_ALPHA_CORE"
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-gray-400 tracking-[0.4em] uppercase ml-1 italic font-technical">Abstract_Brief</label>
                                        <textarea
                                            rows={2}
                                            value={activeLangTab === 'EN' ? formData.description : (formData.descriptionAm || '')}
                                            onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'description' : 'descriptionAm']: e.target.value })}
                                            className={`w-full bg-white border border-gray-100 rounded-2xl px-8 py-5 text-sm font-bold text-gray-600 focus:ring-2 focus:ring-[#003366]/10 focus:border-[#003366] transition-all resize-none outline-none shadow-sm ${activeLangTab === 'AM' ? 'Amharic-font leading-relaxed' : ''}`}
                                            placeholder="Overview summary..."
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-gray-400 tracking-[0.4em] uppercase ml-1 italic font-technical">Technical_Matrix_Intel</label>
                                        <textarea
                                            rows={6}
                                            value={activeLangTab === 'EN' ? formData.details : (formData.detailsAm || '')}
                                            onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'details' : 'detailsAm']: e.target.value })}
                                            className={`w-full bg-white border border-gray-100 rounded-2xl px-8 py-6 text-sm font-bold text-[#0a0a0a] leading-relaxed focus:ring-2 focus:ring-[#003366]/10 focus:border-[#003366] transition-all resize-none h-56 outline-none shadow-sm ${activeLangTab === 'AM' ? 'Amharic-font leading-loose text-base' : ''}`}
                                            placeholder="Detailed institutional capability descriptors, specifications, and impact metrics..."
                                        />
                                    </div>

                                    <div className="p-10 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-6">
                                        <div className="flex items-center gap-4 mb-2">
                                            <div className="h-8 w-8 bg-gray-50 rounded-lg flex items-center justify-center text-[#c5a059]">
                                                <Activity className="h-4 w-4" />
                                            </div>
                                            <span className="font-technical text-[10px] font-black uppercase text-gray-400 tracking-widest">Visual_Asset_Deployment</span>
                                        </div>
                                        <ImageUploader
                                            label="Service Image"
                                            value={formData.imageUrl || ''}
                                            onChange={(val) => setFormData({ ...formData, imageUrl: val })}
                                        />
                                    </div>

                                    <div className="pt-10 flex justify-end sticky bottom-0 bg-gray-50/50 backdrop-blur-xl -mx-16 px-16 pb-8 border-t border-gray-100">
                                        <button
                                            onClick={handleSaveItem}
                                            className="bg-[#0a0a0a] text-white font-black text-[11px] tracking-[0.5em] px-16 py-6 rounded-2xl shadow-2xl hover:bg-[#c5a059] hover:text-[#0a0a0a] transition-all flex items-center uppercase group btn-haptic"
                                        >
                                            <Save className="h-5 w-5 mr-4 group-hover:scale-125 transition-transform" /> {editingItem ? 'COMMIT_CHANGES' : 'REGISTER_CAPABILITY'}
                                        </button>
                                    </div>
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
                    <div className="fixed inset-0 z-[210] flex items-center justify-center p-8 bg-[#0a0a0a]/90 backdrop-blur-3xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative w-full max-w-md bg-white rounded-[2rem] p-16 text-center shadow-2xl border border-gray-100"
                        >
                            <div className="h-24 w-24 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-inner group">
                                <Trash2 className="h-10 w-10 group-hover:shake" />
                            </div>
                            <h3 className="text-3xl font-black text-[#0a0a0a] uppercase tracking-tighter mb-6 italic leading-none">Terminate Service</h3>
                            <p className="text-gray-400 text-[11px] font-bold leading-relaxed mb-12 uppercase tracking-[0.2em] px-6 italic">
                                This action will permanently decommission this institutional asset. Confirm termination sequence.
                            </p>
                            <div className="flex flex-col gap-4">
                                <button
                                    onClick={() => handleDelete(isDeleting)}
                                    className="w-full py-6 bg-red-600 text-white rounded-2xl font-black text-[11px] tracking-[0.4em] uppercase transition-all hover:bg-red-700 shadow-2xl shadow-red-600/30 btn-haptic"
                                >
                                    TERMINATE
                                </button>
                                <button
                                    onClick={() => setIsDeleting(null)}
                                    className="w-full py-6 bg-gray-50 text-gray-400 rounded-2xl font-black text-[11px] tracking-[0.4em] uppercase transition-all hover:bg-gray-100 font-technical italic"
                                >
                                    ABORT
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

export default ServiceManager;
