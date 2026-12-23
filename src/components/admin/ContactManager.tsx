import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Save, Layout, MapPin, Phone,
    Mail, MessageSquare, Globe, Shield, Activity
} from 'lucide-react';
import { contactService, type ContactContent } from '../../services/contactService';

const ContactManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<ContactContent | null>(null);
    const [activeSection, setActiveSection] = useState<'header' | 'details' | 'form'>('header');
    const [activeLang, setActiveLang] = useState<'EN' | 'AM'>('EN');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchContent = async () => {
            const data = await contactService.getContactContent();
            setContent(data);
        };
        fetchContent();
    }, []);

    const handleSave = async () => {
        if (!content) return;
        setIsSaving(true);
        try {
            await contactService.updateContactContent(content);
            setIsSaving(false);
            toast.success("Updated successfully");
        } catch (error) {
            console.error("Failed to update contact content", error);
            toast.error("Failed to update contact content");
            setIsSaving(false);
        }
    };

    const updateField = (section: keyof ContactContent, field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            [section]: { ...(content[section] as unknown as Record<string, unknown>), [field]: value }
        });
    };

    const updateNestedField = (section: keyof ContactContent, subSection: string, field: string, value: string) => {
        if (!content) return;
        const currentSection = content[section] as unknown as Record<string, Record<string, unknown>>;
        setContent({
            ...content,
            [section]: {
                ...currentSection,
                [subSection]: { ...currentSection[subSection], [field]: value }
            }
        });
    };

    if (!content) return null;

    const isAmharic = activeLang === 'AM';

    return (
        <div className="space-y-8">
            {/* Control Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-white p-10 rounded-3xl border border-gray-100 shadow-xl relative overflow-hidden">
                                <div className="relative z-10">
                    <h2 className="text-3xl font-bold text-[#111111] tracking-tight mb-2">Contact Page Editor</h2>
                    <p className="text-xs font-bold text-slate-600 flex items-center">
                        <Activity className="h-3 w-3 mr-2 text-blue-600" /> Content Editor
                    </p>
                </div>
                <div className="flex items-center space-x-6 relative z-10">
                    <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100 shadow-inner">
                        <button
                            onClick={() => setActiveLang('EN')}
                            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all  ${activeLang === 'EN' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}
                        >
                            EN
                        </button>
                        <button
                            onClick={() => setActiveLang('AM')}
                            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all  ${activeLang === 'AM' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-600 hover:text-gray-600'}`}
                        >
                            AM
                        </button>
                    </div>
                    {!readOnly ? (
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-[#111111] hover:bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold text-xs flex items-center shadow-xl transition-all group"
                        >
                            {isSaving ? (
                                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                            ) : (
                                <Save className="h-5 w-5 mr-3 group-hover:scale-125 transition-transform" />
                            )}
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    ) : (
                        <div className="flex items-center bg-gray-50 text-slate-600 px-8 py-4 rounded-2xl border border-gray-100 font-bold text-xs">
                            <Shield className="h-4 w-4 mr-3 opacity-50" /> Read-Only
                        </div>
                    )}
                </div>
            </div>

            {/* Section Tabs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { id: 'header', icon: <Layout className="h-5 w-5" />, label: 'Introduction' },
                    { id: 'details', icon: <MapPin className="h-5 w-5" />, label: 'Contact Details' },
                    { id: 'form', icon: <MessageSquare className="h-5 w-5" />, label: 'Form Settings' }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveSection(tab.id as typeof activeSection)}
                        className={`flex items-center p-8 rounded-2xl border transition-all ${activeSection === tab.id ? 'bg-white border-blue-600 shadow-xl' : 'bg-gray-50 border-transparent hover:border-gray-200'}`}
                    >
                        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mr-6 transition-all ${activeSection === tab.id ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' : 'bg-white text-slate-600 border border-gray-100 shadow-sm'}`}>
                            {tab.icon}
                        </div>
                        <div className="text-left">
                            <h3 className={`text-xs font-bold   ${activeSection === tab.id ? 'text-[#111111]' : 'text-slate-600'}`}>{tab.label}</h3>
                            <div className={`h-1 w-8 rounded-full mt-3 transition-all ${activeSection === tab.id ? 'bg-blue-600' : 'bg-transparent'}`}></div>
                        </div>
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeSection}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="bg-white p-10 rounded-3xl border border-gray-100 shadow-lg relative overflow-hidden"
                >
                    
                    {activeSection === 'header' && (
                        <div className="space-y-8">
                            <div className="space-y-6">
                                <label className="text-xs font-bold text-slate-600 ml-1">Page Title</label>
                                <input aria-label="Page Title"
                                    type="text"
                                    value={isAmharic ? content.header.titleAm : content.header.title}
                                    onChange={(e) => updateField('header', isAmharic ? 'titleAm' : 'title', e.target.value)}
                                    className={`w-full bg-gray-50 border border-gray-100 rounded-2xl p-8 text-3xl font-bold text-[#111111] leading-none focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                />
                            </div>
                            <div className="space-y-6">
                                <label className="text-xs font-bold text-slate-600 ml-1">Subtitle</label>
                                <textarea aria-label="Subtitle"
                                    rows={4}
                                    value={isAmharic ? content.header.subtitleAm : content.header.subtitle}
                                    onChange={(e) => updateField('header', isAmharic ? 'subtitleAm' : 'subtitle', e.target.value)}
                                    className={`w-full bg-gray-50 border border-gray-100 rounded-2xl p-8 text-base font-bold text-gray-600 leading-relaxed focus:ring-1 focus:ring-blue-600/30 outline-none transition-all resize-none ${isAmharic ? 'Amharic-font' : ''}`}
                                />
                            </div>
                        </div>
                    )}

                    {activeSection === 'details' && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="p-8 bg-gray-50/50 rounded-2xl border border-gray-100 space-y-6 group hover:bg-white hover:shadow-xl transition-all duration-500">
                                    <div className="flex items-center space-x-4 mb-2">
                                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                            <MapPin className="h-5 w-5" />
                                        </div>
                                        <h3 className="text-xs font-bold text-[#111111]">Office</h3>
                                    </div>
                                    <input aria-label="Label"
                                        type="text"
                                        placeholder="Label"
                                        value={isAmharic ? content.details.hq.titleAm : content.details.hq.title}
                                        onChange={(e) => updateNestedField('details', 'hq', isAmharic ? 'titleAm' : 'title', e.target.value)}
                                        className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-3 text-xs font-bold text-slate-600   focus:ring-1 focus:ring-blue-600/20 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                    <input aria-label="Address"
                                        type="text"
                                        placeholder="Address"
                                        value={isAmharic ? content.details.hq.valueAm : content.details.hq.value}
                                        onChange={(e) => updateNestedField('details', 'hq', isAmharic ? 'valueAm' : 'value', e.target.value)}
                                        className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/20 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                </div>

                                <div className="p-8 bg-gray-50/50 rounded-2xl border border-gray-100 space-y-6 group hover:bg-white hover:shadow-xl transition-all duration-500">
                                    <div className="flex items-center space-x-4 mb-2">
                                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 text-emerald-800 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                                            <Phone className="h-5 w-5" />
                                        </div>
                                        <h3 className="text-xs font-bold text-[#111111]">Phone</h3>
                                    </div>
                                    <input aria-label="Phone title"
                                        type="text"
                                        value={isAmharic ? content.details.hotline.titleAm : content.details.hotline.title}
                                        onChange={(e) => updateNestedField('details', 'hotline', isAmharic ? 'titleAm' : 'title', e.target.value)}
                                        className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-3 text-xs font-bold text-slate-600   focus:ring-1 focus:ring-blue-600/20 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                    <input aria-label="Phone text"
                                        type="text"
                                        value={content.details.hotline.value}
                                        onChange={(e) => updateNestedField('details', 'hotline', 'value', e.target.value)}
                                        className="w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/20 outline-none transition-all"
                                    />
                                </div>

                                <div className="p-8 bg-gray-50/50 rounded-2xl border border-gray-100 space-y-6 group hover:bg-white hover:shadow-xl transition-all duration-500">
                                    <div className="flex items-center space-x-4 mb-2">
                                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                            <Mail className="h-5 w-5" />
                                        </div>
                                        <h3 className="text-xs font-bold text-[#111111]">Email</h3>
                                    </div>
                                    <input aria-label="Email title"
                                        type="text"
                                        value={isAmharic ? content.details.email.titleAm : content.details.email.title}
                                        onChange={(e) => updateNestedField('details', 'email', isAmharic ? 'titleAm' : 'title', e.target.value)}
                                        className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-3 text-xs font-bold text-slate-600   focus:ring-1 focus:ring-blue-600/20 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                    <input aria-label="Email text"
                                        type="text"
                                        value={content.details.email.value}
                                        onChange={(e) => updateNestedField('details', 'email', 'value', e.target.value)}
                                        className="w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/20 outline-none transition-all"
                                    />
                                </div>

                                <div className="p-8 bg-gray-50/50 rounded-2xl border border-gray-100 space-y-6 group hover:bg-white hover:shadow-xl transition-all duration-500">
                                    <div className="flex items-center space-x-4 mb-2">
                                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-all">
                                            <Globe className="h-5 w-5" />
                                        </div>
                                        <h3 className="text-xs font-bold text-[#111111]">Website</h3>
                                    </div>
                                    <input aria-label="Website title"
                                        type="text"
                                        value={isAmharic ? content.details.digital.titleAm : content.details.digital.title}
                                        onChange={(e) => updateNestedField('details', 'digital', isAmharic ? 'titleAm' : 'title', e.target.value)}
                                        className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-3 text-xs font-bold text-slate-600   focus:ring-1 focus:ring-blue-600/20 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                    <input aria-label="Website text"
                                        type="text"
                                        value={content.details.digital.value}
                                        onChange={(e) => updateNestedField('details', 'digital', 'value', e.target.value)}
                                        className="w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/20 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            {/* Opening hours and map (optional; shown on the public Contact page only when filled in) */}
                            <div className="mt-12 space-y-4 rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
                                <h3 className="text-sm font-bold text-[#111111]">Opening hours and map (optional)</h3>
                                <label className="block space-y-2">
                                    <span className="text-xs font-bold text-slate-600">{isAmharic ? 'Opening hours (Amharic)' : 'Opening hours (English)'}</span>
                                    <textarea
                                        rows={3}
                                        value={(isAmharic ? content.hoursAm : content.hours) ?? ''}
                                        onChange={(e) => setContent({ ...content, [isAmharic ? 'hoursAm' : 'hours']: e.target.value })}
                                        className={`w-full rounded-2xl border border-gray-100 bg-white px-6 py-4 text-sm font-bold text-[#111111] shadow-sm outline-none ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                </label>
                                <label className="block space-y-2">
                                    <span className="text-xs font-bold text-slate-600">Map link (full address starting with https://)</span>
                                    <input
                                        type="url"
                                        value={content.mapUrl ?? ''}
                                        onChange={(e) => setContent({ ...content, mapUrl: e.target.value })}
                                        className="w-full rounded-2xl border border-gray-100 bg-white px-6 py-4 text-sm font-bold text-[#111111] shadow-sm outline-none"
                                    />
                                </label>
                            </div>

                            {/* Direct Access Promo */}
                            <div className="mt-12 p-12 bg-[#111111] rounded-3xl text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 blur-[100px] pointer-events-none group-hover:bg-blue-600/20 transition-all duration-700"></div>
                                <div className="relative z-10 space-y-10">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-1 w-10 bg-blue-600"></div>
                                        <h3 className="text-xs font-bold text-blue-700">Call-to-Action Banner</h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-4">
                                            <label className="text-xs font-bold text-white/80 ml-1">Heading</label>
                                            <input aria-label="Heading"
                                                type="text"
                                                value={isAmharic ? content.directAccess.titleAm : content.directAccess.title}
                                                onChange={(e) => updateField('directAccess', isAmharic ? 'titleAm' : 'title', e.target.value)}
                                                className={`w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-base font-bold text-white focus:ring-1 focus:ring-blue-600/40 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                            />
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-xs font-bold text-white/80 ml-1">Description</label>
                                            <textarea aria-label="Description"
                                                rows={2}
                                                value={isAmharic ? content.directAccess.descAm : content.directAccess.desc}
                                                onChange={(e) => updateField('directAccess', isAmharic ? 'descAm' : 'desc', e.target.value)}
                                                className={`w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white/80 leading-relaxed resize-none focus:ring-1 focus:ring-blue-600/40 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-xs font-bold text-white/80 ml-1">Button Label</label>
                                        <input aria-label="Button Label"
                                            type="text"
                                            value={isAmharic ? content.directAccess.ctaAm : content.directAccess.cta}
                                            onChange={(e) => updateField('directAccess', isAmharic ? 'ctaAm' : 'cta', e.target.value)}
                                            className={`w-full max-w-sm bg-white text-[#111111] border-none rounded-xl px-6 py-4 text-xs font-bold   hover:bg-blue-600 hover:text-white transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'form' && (
                        <div className="space-y-8">
                            <div className="space-y-6">
                                <label className="text-xs font-bold text-slate-600 ml-1">Form Title</label>
                                <input aria-label="Form Title"
                                    type="text"
                                    value={isAmharic ? content.form.titleAm : content.form.title}
                                    onChange={(e) => updateField('form', isAmharic ? 'titleAm' : 'title', e.target.value)}
                                    className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-8 py-6 text-2xl font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="p-10 bg-gray-50/50 rounded-3xl border border-gray-100 space-y-8 relative overflow-hidden group hover:bg-white hover:shadow-2xl transition-all duration-500">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/[0.03] blur-3xl"></div>
                                    <h3 className="text-xs font-bold text-blue-600 flex items-center">
                                        <div className="h-1 w-6 bg-blue-600 mr-3"></div> Field Labels
                                    </h3>
                                    {Object.keys(content.form.labels).filter(k => !k.endsWith('Am')).map(labelKey => (
                                        <div key={labelKey} className="space-y-3">
                                            <label className="text-xs font-bold text-slate-600 ml-1">{labelKey}</label>
                                            <input aria-label={`Field label: ${labelKey}`}
                                                type="text"
                                                value={(content.form.labels as Record<string, string>)[isAmharic ? `${labelKey}Am` : labelKey]}
                                                onChange={(e) => updateNestedField('form', 'labels', isAmharic ? `${labelKey}Am` : labelKey, e.target.value)}
                                                className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-3.5 text-sm font-bold text-gray-700 outline-none focus:ring-1 focus:ring-blue-600/20 transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="p-10 bg-gray-50/50 rounded-3xl border border-gray-100 space-y-8 relative overflow-hidden group hover:bg-white hover:shadow-2xl transition-all duration-500">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/[0.03] blur-3xl"></div>
                                    <h3 className="text-xs font-bold text-indigo-600 flex items-center">
                                        <div className="h-1 w-6 bg-indigo-600 mr-3"></div> Placeholders
                                    </h3>
                                    {Object.keys(content.form.placeholders).filter(k => !k.endsWith('Am')).map(pk => (
                                        <div key={pk} className="space-y-3">
                                            <label className="text-xs font-bold text-slate-600 ml-1">{pk}</label>
                                            <input aria-label={`Placeholder: ${pk}`}
                                                type="text"
                                                value={(content.form.placeholders as Record<string, string>)[isAmharic ? `${pk}Am` : pk]}
                                                onChange={(e) => updateNestedField('form', 'placeholders', isAmharic ? `${pk}Am` : pk, e.target.value)}
                                                className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-6 py-3.5 text-sm font-bold text-slate-600 italic outline-none focus:ring-1 focus:ring-indigo-600/20 transition-all ${isAmharic ? 'Amharic-font' : ''}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default ContactManager;
