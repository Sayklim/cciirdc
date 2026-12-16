import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Globe, Shield, Plus, Trash2, Link } from 'lucide-react';
import { footerService, type FooterContent } from '../../services/footerService';

const FooterManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<FooterContent | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [activeLangTab, setActiveLangTab] = useState<'EN' | 'AM'>('EN');

    useEffect(() => {
        const fetchContent = async () => {
            const data = await footerService.getFooterContent();
            setContent(data);
        };
        fetchContent();
    }, []);

    const handleSave = async () => {
        if (!content) return;
        setIsSaving(true);
        try {
            await footerService.updateFooterContent(content);
            toast.success("Footer updated successfully");
        } catch (error) {
            console.error("Failed to update footer", error);
            toast.error("Failed to update footer");
        } finally {
            setIsSaving(false);
        }
    };

    const handleChange = (field: keyof FooterContent, value: string) => {
        if (!content) return;
        setContent({ ...content, [field]: value });
    };

    if (!content) return null;

    const SectionCard = ({ title, icon, children, delay = 0 }: { title: string; icon: React.ReactNode; children: React.ReactNode; delay?: number }) => (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="bg-white rounded-3xl border border-gray-100 shadow-lg overflow-hidden"
        >
            <div className="flex items-center gap-3 px-8 py-5 border-b border-gray-50 bg-gray-50/50">
                <div className="h-8 w-8 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    {icon}
                </div>
                <h3 className="text-[11px] font-black uppercase text-gray-500 tracking-widest">{title}</h3>
            </div>
            <div className="p-8 space-y-6">
                {children}
            </div>
        </motion.div>
    );

    const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
        <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">{label}</label>
            {children}
        </div>
    );

    const inputClass = (amharic = false) =>
        `w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-semibold text-[#111111] focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all ${amharic ? 'Amharic-font' : ''}`;

    const isAm = activeLangTab === 'AM';

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-black text-[#111111] tracking-tighter uppercase">Footer Editor</h2>
                    <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-1 flex items-center gap-2">
                        <Globe className="h-3 w-3 text-blue-600" /> Content Editor
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Language Toggle */}
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        {(['EN', 'AM'] as const).map(lang => (
                            <button
                                key={lang}
                                onClick={() => setActiveLangTab(lang)}
                                className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeLangTab === lang ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                {lang === 'EN' ? 'English' : 'አማርኛ'}
                            </button>
                        ))}
                    </div>

                    {!readOnly ? (
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-blue-600 text-white px-6 py-3 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all font-black text-[10px] tracking-widest uppercase flex items-center gap-3 disabled:opacity-60"
                        >
                            {isSaving ? (
                                <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    ) : (
                        <div className="flex items-center gap-2 bg-gray-50 text-gray-400 px-6 py-3 rounded-2xl border border-gray-100 font-black text-[10px] tracking-widest uppercase">
                            <Shield className="h-4 w-4 opacity-50" /> Read-Only
                        </div>
                    )}
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Brand & Description */}
                <SectionCard title="Brand & Description" icon={<Globe className="h-4 w-4" />} delay={0}>
                    <Field label="Description">
                        <textarea
                            rows={4}
                            value={isAm ? content.descriptionAm : content.description}
                            onChange={(e) => handleChange(isAm ? 'descriptionAm' : 'description', e.target.value)}
                            className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm font-semibold text-gray-600 leading-relaxed focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all resize-none ${isAm ? 'Amharic-font' : ''}`}
                            placeholder="Enter footer description..."
                        />
                    </Field>
                    <Field label="Copyright Text">
                        <input
                            type="text"
                            value={isAm ? content.rightsAm : content.rights}
                            onChange={(e) => handleChange(isAm ? 'rightsAm' : 'rights', e.target.value)}
                            className={inputClass(isAm)}
                            placeholder="© 2026 CCIIRDC. All rights reserved."
                        />
                    </Field>
                </SectionCard>

                {/* Contact Information */}
                <SectionCard title="Contact Information" icon={<Phone className="h-4 w-4" />} delay={0.05}>
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Phone">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={content.phone}
                                    onChange={(e) => handleChange('phone', e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 pl-11 text-sm font-semibold text-[#111111] focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all"
                                />
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-600" />
                            </div>
                        </Field>
                        <Field label="Email">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={content.email}
                                    onChange={(e) => handleChange('email', e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 pl-11 text-sm font-semibold text-[#111111] focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all"
                                />
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-600" />
                            </div>
                        </Field>
                    </div>
                    <Field label="Address">
                        <div className="relative">
                            <input
                                type="text"
                                value={isAm ? content.locationAm : content.location}
                                onChange={(e) => handleChange(isAm ? 'locationAm' : 'location', e.target.value)}
                                className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 pl-11 text-sm font-semibold text-[#111111] focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all ${isAm ? 'Amharic-font' : ''}`}
                            />
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-600" />
                        </div>
                    </Field>
                    <Field label="Address (Sub-line)">
                        <input
                            type="text"
                            value={isAm ? content.locationSubAm : content.locationSub}
                            onChange={(e) => handleChange(isAm ? 'locationSubAm' : 'locationSub', e.target.value)}
                            className={inputClass(isAm)}
                        />
                    </Field>
                </SectionCard>

                {/* Social Media */}
                <SectionCard title="Social Media Links" icon={<Twitter className="h-4 w-4" />} delay={0.1}>
                    <div className="space-y-4">
                        <Field label="Facebook">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={content.facebook}
                                    onChange={(e) => handleChange('facebook', e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 pl-11 text-sm text-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all"
                                    placeholder="https://facebook.com/..."
                                />
                                <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#1877F2]" />
                            </div>
                        </Field>
                        <Field label="X (Twitter)">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={content.twitter}
                                    onChange={(e) => handleChange('twitter', e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 pl-11 text-sm text-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all"
                                    placeholder="https://x.com/..."
                                />
                                <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#1DA1F2]" />
                            </div>
                        </Field>
                        <Field label="LinkedIn">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={content.linkedin}
                                    onChange={(e) => handleChange('linkedin', e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 pl-11 text-sm text-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:bg-white outline-none transition-all"
                                    placeholder="https://linkedin.com/..."
                                />
                                <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#0A66C2]" />
                            </div>
                        </Field>
                    </div>
                </SectionCard>

                {/* External Links */}
                <SectionCard title="External Links" icon={<Link className="h-4 w-4" />} delay={0.15}>
                    <Field label="Section Heading">
                        <input
                            type="text"
                            value={isAm ? content.externalLinksHeadAm : content.externalLinksHead}
                            onChange={(e) => handleChange(isAm ? 'externalLinksHeadAm' : 'externalLinksHead', e.target.value)}
                            className={inputClass(isAm)}
                            placeholder="External Resources"
                        />
                    </Field>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase">
                                Links <span className="text-gray-300 ml-2">{content.externalLinks?.length || 0} total</span>
                            </label>
                            {!readOnly && (
                                <button
                                    onClick={() => {
                                        const newLinks = [...(content.externalLinks || []), { title: 'New Link', titleAm: 'አዲስ ሊንክ', url: 'https://' }];
                                        handleChange('externalLinks', newLinks as any);
                                    }}
                                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-[9px] font-black tracking-widest uppercase hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20"
                                >
                                    <Plus className="h-3 w-3" /> Add Link
                                </button>
                            )}
                        </div>

                        <div className="space-y-3">
                            {(content.externalLinks || []).map((link, index) => (
                                <div key={index} className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 group hover:bg-white hover:shadow-md transition-all">
                                    <div className="flex-grow grid grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Label ({activeLangTab})</p>
                                            <input
                                                type="text"
                                                value={isAm ? link.titleAm : link.title}
                                                onChange={(e) => {
                                                    const newLinks = [...content.externalLinks];
                                                    if (isAm) newLinks[index].titleAm = e.target.value;
                                                    else newLinks[index].title = e.target.value;
                                                    handleChange('externalLinks', newLinks as any);
                                                }}
                                                className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#111111] focus:ring-2 focus:ring-blue-600/20 outline-none transition-all ${isAm ? 'Amharic-font' : ''}`}
                                            />
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">URL</p>
                                            <input
                                                type="text"
                                                value={link.url}
                                                onChange={(e) => {
                                                    const newLinks = [...content.externalLinks];
                                                    newLinks[index].url = e.target.value;
                                                    handleChange('externalLinks', newLinks as any);
                                                }}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-xs text-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                    {!readOnly && (
                                        <button
                                            onClick={() => {
                                                const newLinks = content.externalLinks.filter((_, i) => i !== index);
                                                handleChange('externalLinks', newLinks as any);
                                            }}
                                            className="h-9 w-9 mt-6 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl flex items-center justify-center transition-all flex-shrink-0"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </div>
                            ))}
                            {(!content.externalLinks || content.externalLinks.length === 0) && (
                                <div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-2xl">
                                    <Link className="h-6 w-6 text-gray-200 mx-auto mb-2" />
                                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No links added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </SectionCard>

                {/* Institutional Affiliation */}
                <SectionCard title="Institutional Affiliation" icon={<Shield className="h-4 w-4" />} delay={0.2}>
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Parent Organization">
                            <input
                                type="text"
                                value={isAm ? (content.parentOrgAm || '') : (content.parentOrg || '')}
                                onChange={(e) => handleChange(isAm ? 'parentOrgAm' : 'parentOrg', e.target.value)}
                                className={inputClass(isAm)}
                                placeholder="Ministry of Industry"
                            />
                        </Field>
                        <Field label="Country">
                            <input
                                type="text"
                                value={isAm ? (content.countryAm || '') : (content.country || '')}
                                onChange={(e) => handleChange(isAm ? 'countryAm' : 'country', e.target.value)}
                                className={inputClass(isAm)}
                                placeholder="Ethiopia"
                            />
                        </Field>
                    </div>
                </SectionCard>

                {/* Footer Pillars */}
                <SectionCard title="Footer Pillars" icon={<Globe className="h-4 w-4" />} delay={0.25}>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Pillar Labels</label>
                            <button
                                onClick={() => {
                                    const newPillars = [...(content.footerPillars || []), { en: 'New Pillar', am: 'አዲስ ምድብ' }];
                                    handleChange('footerPillars', newPillars as any);
                                }}
                                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-[9px] font-black tracking-widest uppercase hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20"
                            >
                                <Plus className="h-3 w-3" /> Add Pillar
                            </button>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            {(content.footerPillars || []).map((pillar, index) => (
                                <div key={index} className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 group hover:bg-white hover:shadow-md transition-all">
                                    <div className="flex-grow grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            value={pillar.en}
                                            onChange={(e) => {
                                                const newPillars = [...content.footerPillars];
                                                newPillars[index].en = e.target.value;
                                                handleChange('footerPillars', newPillars as any);
                                            }}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#111111] outline-none"
                                            placeholder="EN Label"
                                        />
                                        <input
                                            type="text"
                                            value={pillar.am}
                                            onChange={(e) => {
                                                const newPillars = [...content.footerPillars];
                                                newPillars[index].am = e.target.value;
                                                handleChange('footerPillars', newPillars as any);
                                            }}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#111111] Amharic-font outline-none"
                                            placeholder="AM Label"
                                        />
                                    </div>
                                    <button
                                        onClick={() => {
                                            const newPillars = content.footerPillars.filter((_, i) => i !== index);
                                            handleChange('footerPillars', newPillars as any);
                                        }}
                                        className="h-9 w-9 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl flex items-center justify-center transition-all flex-shrink-0"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </SectionCard>
            </div>
        </div>
    );
};

export default FooterManager;
