import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Edit2, Trash2, Save,
    Layout, Settings, Activity,
    Zap, ShieldCheck, Microscope, Shield
} from 'lucide-react';
import { serviceService, type ServiceItemWithMedia, type ServiceContent } from '../../services/serviceService';
import ImageUploader from '../common/ImageUpload';
import ContentWorkflowPanel from './ContentWorkflowPanel';
import StatusBadge from './StatusBadge';
import LangTabs from './LangTabs';
import Dialog from '../ui/Dialog';
import ConfirmDialog from '../ui/ConfirmDialog';
import Button from '../ui/Button';
import { TextField, TextAreaField, SelectField } from '../ui/Field';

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
                    <h2 className="text-2xl font-bold text-[#111111] tracking-tight">Services Editor</h2>
                    <p className="text-xs font-bold text-slate-600 mt-1">Content Editor</p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button onClick={() => setActiveSection('items')} className={`px-5 py-2 rounded-xl text-xs font-bold  transition-all  ${activeSection === 'items' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}>Services</button>
                        <button onClick={() => setActiveSection('header')} className={`px-5 py-2 rounded-xl text-xs font-bold  transition-all  ${activeSection === 'header' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}>Page Header</button>
                    </div>
                    {!readOnly ? (
                        <div className="flex items-center gap-3">
                            <button onClick={handleSave} disabled={isSaving} className="flex items-center bg-white border border-gray-200 hover:border-blue-600 text-gray-600 hover:text-blue-600 px-5 py-2.5 rounded-2xl font-bold text-xs gap-2 transition-all">
                                {isSaving ? <div className="h-3.5 w-3.5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                {isSaving ? 'Saving...' : 'Save Header'}
                            </button>
                            <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-bold text-xs">
                                <Plus className="h-4 w-4 mr-2" /> Add Service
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
                        className="bg-white p-12 rounded-3xl border border-slate-100 shadow-xl relative overflow-hidden"
                    >
                                                <div className="flex justify-between items-center bg-slate-50 p-8 rounded-3xl border border-slate-100 relative z-10 mb-12">
                            <h3 className="text-xs font-bold text-slate-600 flex items-center">
                                <Layout className="h-4 w-4 mr-4" /> Page Header Metadata
                            </h3>
                            <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100">
                                {['EN', 'AM'].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => setActiveLangTab(l as typeof activeLangTab)}
                                        className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${activeLangTab === l ? 'bg-[#111111] text-white' : 'text-slate-600 hover:text-slate-600'}`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-8">
                            <div className="space-y-6">
                                <label className="text-xs font-bold text-slate-600 ml-1">Display Title</label>
                                <input aria-label="Display Title"
                                    type="text"
                                    value={activeLangTab === 'EN' ? content.header.title : content.header.titleAm}
                                    onChange={(e) => handleHeaderUpdate(activeLangTab === 'EN' ? 'title' : 'titleAm', e.target.value)}
                                    className={`w-full bg-slate-50 border border-slate-100 rounded-2xl p-8 text-3xl font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${activeLangTab === 'AM' ? 'Amharic-font' : ''}`}
                                />
                            </div>
                            <div className="space-y-6">
                                <label className="text-xs font-bold text-slate-600 ml-1">Subtitle</label>
                                <textarea aria-label="Subtitle"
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
                                            <div className="text-xs font-bold text-blue-700 line-clamp-1">{service.category}</div>
                                            <div className="flex space-x-2 -mt-1">
                                                <button
                                                    onClick={() => handleOpenModal(service)}
                                                    aria-label={`Edit ${service.title}`}
                                                    className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-slate-600 hover:text-blue-600 hover:shadow-lg transition-all border border-slate-100 shadow-sm"
                                                >
                                                    <Edit2 className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => setIsDeleting(service.id)}
                                                    aria-label={`Delete ${service.title}`}
                                                    className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-slate-600 hover:text-red-500 hover:shadow-lg transition-all border border-slate-100 shadow-sm"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <h3 className="text-xl font-bold mb-3 text-slate-900 tracking-tight line-clamp-1 leading-none group-hover:text-blue-600 transition-colors">{service.title}</h3>
                                        <p className="text-slate-600 font-bold text-xs leading-relaxed mb-8 line-clamp-2 opacity-80">
                                            {service.description}
                                        </p>
                                    </div>

                                    <div className="pt-6 border-t border-slate-50">
                                        <div className="flex items-center space-x-4 text-xs font-bold text-slate-600 font-technical">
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
            <Dialog
                open={isModalOpen}
                size="lg"
                title={editingItem ? 'Edit service' : 'Add service'}
                onClose={() => setIsModalOpen(false)}
                closeOnBackdrop={false}
                headerExtra={<LangTabs value={activeLangTab} onChange={setActiveLangTab} />}
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveItem}><Save className="h-4 w-4" aria-hidden="true" /> {editingItem ? 'Save changes' : 'Add service'}</Button>
                    </>
                }
            >
                <div className="space-y-6">
                    <ContentWorkflowPanel entity="services" id={editingItem?.id} status={formData.status} onStatusChange={(status) => setFormData({ ...formData, status })} />

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <TextField
                            label={activeLangTab === 'EN' ? 'Title (English)' : 'Title (Amharic)'}
                            lang={activeLangTab === 'AM' ? 'am' : 'en'}
                            value={activeLangTab === 'EN' ? formData.title : (formData.titleAm || '')}
                            onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'title' : 'titleAm']: e.target.value })}
                            placeholder="e.g. Chemical engineering audit"
                        />
                        <SelectField
                            label="Service type"
                            value={formData.tag}
                            onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                        >
                            {['R&D', 'Technical', 'Capacity', 'Support'].map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </SelectField>
                    </div>

                    <TextField
                        label="Category"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    />

                    <TextAreaField
                        label={activeLangTab === 'EN' ? 'Short description (English)' : 'Short description (Amharic)'}
                        lang={activeLangTab === 'AM' ? 'am' : 'en'}
                        rows={2}
                        value={activeLangTab === 'EN' ? formData.description : (formData.descriptionAm || '')}
                        onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'description' : 'descriptionAm']: e.target.value })}
                        placeholder="One or two sentences"
                    />

                    <TextAreaField
                        label={activeLangTab === 'EN' ? 'Details (English)' : 'Details (Amharic)'}
                        lang={activeLangTab === 'AM' ? 'am' : 'en'}
                        rows={7}
                        value={activeLangTab === 'EN' ? formData.details : (formData.detailsAm || '')}
                        onChange={(e) => setFormData({ ...formData, [activeLangTab === 'EN' ? 'details' : 'detailsAm']: e.target.value })}
                        placeholder="What the service offers, specifications, who it is for"
                    />

                    <ImageUploader
                        label="Service image"
                        value={formData.imageUrl || ''}
                        onChange={(val) => setFormData({ ...formData, imageUrl: val })}
                    />
                </div>
            </Dialog>

            <ConfirmDialog
                open={!!isDeleting}
                danger
                title="Delete service?"
                message="This permanently removes the service from the website. It cannot be undone here."
                confirmLabel="Delete"
                onConfirm={() => isDeleting && handleDelete(isDeleting)}
                onCancel={() => setIsDeleting(null)}
            />
        </div>
    );
};

export default ServiceManager;
