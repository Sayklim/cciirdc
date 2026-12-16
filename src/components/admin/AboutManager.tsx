import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Save, Plus, Trash2,
    Shield, Compass, Eye
} from 'lucide-react';
import type { AboutContent, AboutLeader, AboutSubsector, AboutSectionMeta } from '../../services/aboutService';
import { aboutService } from '../../services/aboutService';
import ImageUpload from '../common/ImageUpload';

const ICON_OPTIONS = ['Dna', 'Zap', 'Layers', 'Palette', 'Beaker', 'FlaskConical', 'Microscope', 'Factory', 'Cpu', 'BookOpen', 'Globe', 'TrendingUp'];

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase">{label}</label>
        {children}
    </div>
);

const inputCls = (am = false) =>
    `w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-bold text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none transition-all placeholder:text-gray-300${am ? ' Amharic-font' : ''}`;

const textareaCls = (am = false) =>
    `w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-bold text-gray-600 leading-relaxed resize-none focus:ring-1 focus:ring-blue-600/30 outline-none transition-all${am ? ' Amharic-font' : ''}`;

const AboutManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<AboutContent | null>(null);
    const [activeSection, setActiveSection] = useState<'header' | 'pillars' | 'ops' | 'labels'>('header');
    const [activeLang, setActiveLang] = useState<'EN' | 'AM'>('EN');
    const [isSaving, setIsSaving] = useState(false);
    const am = activeLang === 'AM';

    useEffect(() => {
        aboutService.getAboutContent().then(setContent);
    }, []);

    const handleSave = async () => {
        if (!content) return;
        setIsSaving(true);
        try {
            await aboutService.updateAboutContent(content);
            toast.success('Saved successfully');
        } catch {
            toast.error('Failed to save');
        } finally {
            setIsSaving(false);
        }
    };

    const updateMeta = (field: keyof AboutSectionMeta, value: string) => {
        if (!content) return;
        setContent({ ...content, sectionMeta: { ...content.sectionMeta, [field]: value } });
    };

    const updateHeader = (field: string, value: unknown) => {
        if (!content) return;
        setContent({ ...content, header: { ...content.header, [field]: value } });
    };

    const updatePillar = (id: string, field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            operationalPillars: content.operationalPillars.map(p => p.id === id ? { ...p, [field]: value } : p)
        });
    };

    const updateStrategic = (field: string, value: unknown) => {
        if (!content) return;
        setContent({ ...content, strategicPillar: { ...content.strategicPillar, [field]: value } });
    };

    const updateSubsector = (id: string, field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            subsectors: content.subsectors.map(s => s.id === id ? { ...s, [field]: value } : s)
        });
    };

    const addSubsector = () => {
        if (!content) return;
        const newSub: AboutSubsector = {
            id: Date.now().toString(),
            title: 'New Service Area',
            titleAm: 'አዲስ የአገልግሎት ዘርፍ',
            desc: 'Description of this service area.',
            descAm: 'የዚህ የአገልግሎት ዘርፍ መግለጫ።',
            icon: 'Layers'
        };
        setContent({ ...content, subsectors: [...(content.subsectors || []), newSub] });
    };

    const deleteSubsector = (id: string) => {
        if (!content) return;
        setContent({ ...content, subsectors: content.subsectors.filter(s => s.id !== id) });
    };

    const addLeader = () => {
        if (!content) return;
        const newLeader: AboutLeader = {
            id: Date.now().toString(),
            name: 'New Leader',
            nameAm: 'አዲስ አመራር',
            role: 'Title / Role',
            roleAm: 'ኃላፊነት',
            bio: 'Biography details...',
            bioAm: 'የሕይወት ታሪክ...',
            image: 'https://ui-avatars.com/api/?name=New+Leader&background=1a365d&color=fff&size=200'
        };
        setContent({ ...content, leaders: [...(content.leaders || []), newLeader] });
    };

    const updateLeader = (id: string, field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            leaders: (content.leaders || []).map(l => l.id === id ? { ...l, [field]: value } : l)
        });
    };

    const deleteLeader = (id: string) => {
        if (!content) return;
        setContent({ ...content, leaders: (content.leaders || []).filter(l => l.id !== id) });
    };

    if (!content) return null;

    const TABS = [
        { id: 'header',     label: 'Overview' },
        { id: 'pillars',    label: 'Strategic Framework' },
        { id: 'ops',        label: 'Operations & Team' },
        { id: 'labels',     label: 'Page Labels' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-black text-[#111111] tracking-tighter uppercase">About Page Editor</h2>
                    <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-1">Content Editor</p>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button onClick={() => setActiveLang('EN')} className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeLang === 'EN' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>EN</button>
                        <button onClick={() => setActiveLang('AM')} className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${activeLang === 'AM' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>AM</button>
                    </div>
                    {!readOnly ? (
                        <button onClick={handleSave} disabled={isSaving} className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 font-black text-[10px] tracking-widest uppercase transition-all">
                            {isSaving ? <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" /> : <Save className="h-3.5 w-3.5 mr-2" />}
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    ) : (
                        <div className="flex items-center gap-2 bg-gray-50 text-gray-400 px-6 py-3 rounded-2xl border border-gray-100 font-black text-[10px] tracking-widest uppercase">
                            <Shield className="h-4 w-4 opacity-50" /> Read-Only
                        </div>
                    )}
                </div>
            </div>

            {/* Section Tabs */}
            <div className="flex flex-wrap gap-2">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveSection(tab.id as typeof activeSection)}
                        className={`px-5 py-2 rounded-2xl text-[10px] font-black tracking-widest transition-all uppercase ${activeSection === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-gray-100 text-gray-400 hover:text-gray-600'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeSection}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="bg-white p-10 rounded-3xl border border-gray-100 shadow-lg">

                    {/* ── OVERVIEW ───────────────────────────────────────────── */}
                    {activeSection === 'header' && (
                        <div className="space-y-8">
                            <Field label="Page Title">
                                <input type="text" value={am ? content.header.titleAm : content.header.title}
                                    onChange={(e) => updateHeader(am ? 'titleAm' : 'title', e.target.value)}
                                    className={inputCls(am) + ' text-2xl font-black'} />
                            </Field>
                            <Field label="Description (Paragraph 1)">
                                <textarea rows={4} value={am ? content.header.p1Am : content.header.p1}
                                    onChange={(e) => updateHeader(am ? 'p1Am' : 'p1', e.target.value)}
                                    className={textareaCls(am)} />
                            </Field>
                            <Field label="Description (Paragraph 2)">
                                <textarea rows={4} value={am ? content.header.p2Am : content.header.p2}
                                    onChange={(e) => updateHeader(am ? 'p2Am' : 'p2', e.target.value)}
                                    className={textareaCls(am)} />
                            </Field>
                            <div className="grid grid-cols-2 gap-6 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                <Field label="Stat Value">
                                    <input type="text" value={content.header.stats.value}
                                        onChange={(e) => updateHeader('stats', { ...content.header.stats, value: e.target.value })}
                                        className={inputCls() + ' text-2xl font-black'} placeholder="e.g. 25+" />
                                </Field>
                                <Field label="Stat Label">
                                    <input type="text" value={am ? content.header.stats.labelAm : content.header.stats.label}
                                        onChange={(e) => updateHeader('stats', { ...content.header.stats, [am ? 'labelAm' : 'label']: e.target.value })}
                                        className={inputCls(am)} placeholder="e.g. Patents Filed" />
                                </Field>
                            </div>
                            <div className="pt-4 border-t border-gray-100">
                                <ImageUpload label="Overview Section Image" value={content.header.imageUrl || ''} onChange={(val) => updateHeader('imageUrl', val)} />
                            </div>
                        </div>
                    )}

                    {/* ── MISSION & VALUES ────────────────────────────────────── */}
                    {activeSection === 'pillars' && (
                        <div className="space-y-8">
                            <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                                <div className="h-1 w-8 bg-blue-600 rounded-full" />
                                <h3 className="text-sm font-black text-[#111111] uppercase tracking-wider">Strategic Framework</h3>
                                <span className="ml-auto text-[10px] font-black text-blue-600 tracking-widest uppercase bg-blue-50 px-3 py-1 rounded-xl">Mission & Vision</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {content.operationalPillars.slice(0, 2).map((pillar, i) => (
                                <div key={pillar.id} className="p-8 bg-gray-50 rounded-2xl border border-gray-100 space-y-6">
                                    <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-600">
                                            {i === 0 ? <Compass className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </div>
                                        <span className="text-[10px] font-black text-blue-600 tracking-widest uppercase bg-white px-3 py-1.5 rounded-xl border border-gray-100">
                                            {pillar.ref || (i === 0 ? 'MISSION' : 'VISION')}
                                        </span>
                                    </div>
                                    <div className="space-y-4">
                                        <Field label="Title">
                                            <input type="text" value={am ? pillar.titleAm : pillar.title}
                                                onChange={(e) => updatePillar(pillar.id, am ? 'titleAm' : 'title', e.target.value)}
                                                className={inputCls(am)} />
                                        </Field>
                                        <Field label="Description">
                                            <textarea rows={3} value={am ? pillar.descAm : pillar.desc}
                                                onChange={(e) => updatePillar(pillar.id, am ? 'descAm' : 'desc', e.target.value)}
                                                className={textareaCls(am)} />
                                        </Field>
                                    </div>
                                </div>
                            ))}
                            </div>

                            {/* Strategic Outlook */}
                            <div className="pt-6 border-t border-gray-100 space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-1 w-8 bg-indigo-600 rounded-full" />
                                    <h3 className="text-sm font-black text-[#111111] uppercase tracking-wider">Strategic Outlook</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Field label="Title">
                                        <input type="text" value={am ? content.strategicPillar.titleAm : content.strategicPillar.title}
                                            onChange={(e) => updateStrategic(am ? 'titleAm' : 'title', e.target.value)}
                                            className={inputCls(am)} />
                                    </Field>
                                    <Field label="Summary">
                                        <textarea rows={3} value={am ? content.strategicPillar.descAm : content.strategicPillar.desc}
                                            onChange={(e) => updateStrategic(am ? 'descAm' : 'desc', e.target.value)}
                                            className={textareaCls(am)} />
                                    </Field>
                                </div>
                                <Field label="Focus Points (comma-separated)">
                                    <input type="text"
                                        value={am ? content.strategicPillar.pointsAm.join(', ') : content.strategicPillar.points.join(', ')}
                                        onChange={(e) => {
                                            const pts = e.target.value.split(',').map(p => p.trim());
                                            updateStrategic(am ? 'pointsAm' : 'points', pts);
                                        }}
                                        className={inputCls(am)} placeholder="Point A, Point B, Point C..." />
                                </Field>
                                <div className="pt-4">
                                    <ImageUpload label="Strategy Image" value={content.strategicPillar.imageUrl || ''} onChange={(val) => updateStrategic('imageUrl', val)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── OPERATIONS & GOVERNANCE ───────────────────────────── */}
                    {activeSection === 'ops' && (
                        <div className="space-y-12">
                            {/* Service Areas */}
                            <div className="space-y-6">
                                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="h-1 w-8 bg-blue-600 rounded-full" />
                                        <h3 className="text-sm font-black text-[#111111] uppercase tracking-wider">Service Areas</h3>
                                    </div>
                                    {!readOnly && (
                                        <button onClick={addSubsector} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-2xl font-black text-[10px] tracking-widest uppercase shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all">
                                            <Plus className="h-3.5 w-3.5" /> Add Area
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 gap-6">
                                    {(content.subsectors || []).map((sub, i) => (
                                        <div key={sub.id} className="relative p-8 bg-gray-50 rounded-2xl border border-gray-100 space-y-6 group">
                                            <div className="flex justify-between items-center">
                                                <span className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Area {i + 1}</span>
                                                {!readOnly && (
                                                    <button onClick={() => deleteSubsector(sub.id)}
                                                        className="h-8 w-8 bg-white border border-gray-100 text-gray-300 hover:text-red-500 hover:border-red-200 rounded-xl flex items-center justify-center transition-all">
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <Field label="Title"><input type="text" value={am ? sub.titleAm : sub.title} onChange={(e) => updateSubsector(sub.id, am ? 'titleAm' : 'title', e.target.value)} className={inputCls(am)} /></Field>
                                                <Field label="Icon">
                                                    <select value={sub.icon} onChange={(e) => updateSubsector(sub.id, 'icon', e.target.value)} className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-bold text-[#111111] outline-none">
                                                        {ICON_OPTIONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
                                                    </select>
                                                </Field>
                                            </div>
                                            <Field label="Description"><textarea rows={3} value={am ? sub.descAm : sub.desc} onChange={(e) => updateSubsector(sub.id, am ? 'descAm' : 'desc', e.target.value)} className={textareaCls(am)} /></Field>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Leadership Team */}
                            <div className="space-y-6 pt-6 border-t border-gray-100">
                                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="h-1 w-8 bg-[#111111] rounded-full" />
                                        <h3 className="text-sm font-black text-[#111111] uppercase tracking-wider">Leadership Team</h3>
                                    </div>
                                    {!readOnly && (
                                        <button onClick={addLeader} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-2xl font-black text-[10px] tracking-widest uppercase shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all">
                                            <Plus className="h-3.5 w-3.5" /> Add Member
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 gap-8">
                                    {(content.leaders || []).map((leader) => (
                                        <div key={leader.id} className="relative p-8 bg-gray-50 rounded-2xl border border-gray-100 group hover:bg-white hover:shadow-lg transition-all duration-300">
                                            <button onClick={() => deleteLeader(leader.id)} className="absolute top-6 right-6 h-9 w-9 bg-white text-gray-300 hover:text-red-500 hover:border-red-200 rounded-xl flex items-center justify-center border border-gray-100 opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="h-4 w-4" /></button>
                                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                                <div className="lg:col-span-3 text-center space-y-4">
                                                    <img src={leader.image} className="w-28 h-28 rounded-2xl mx-auto shadow-xl border-4 border-white object-cover" alt="Leader" />
                                                    <ImageUpload value={leader.image} onChange={(val) => updateLeader(leader.id, 'image', val)} className="text-[11px]" />
                                                </div>
                                                <div className="lg:col-span-9 space-y-5">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                        <Field label="Full Name"><input type="text" value={am ? leader.nameAm : leader.name} onChange={(e) => updateLeader(leader.id, am ? 'nameAm' : 'name', e.target.value)} className={inputCls(am)} /></Field>
                                                        <Field label="Title / Role"><input type="text" value={am ? leader.roleAm : leader.role} onChange={(e) => updateLeader(leader.id, am ? 'roleAm' : 'role', e.target.value)} className={inputCls(am) + ' text-blue-600'} /></Field>
                                                    </div>
                                                    <Field label="Biography"><textarea rows={4} value={am ? leader.bioAm : leader.bio} onChange={(e) => updateLeader(leader.id, am ? 'bioAm' : 'bio', e.target.value)} className={textareaCls(am)} /></Field>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                    {/* ── PAGE LABELS ──────────────────────────────────────── */}
                    {activeSection === 'labels' && (
                        <div className="space-y-8">
                            <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                                <div className="h-1 w-8 bg-blue-600 rounded-full" />
                                <h3 className="text-sm font-black text-[#111111] uppercase tracking-wider">Section Headings &amp; Labels</h3>
                                <span className="ml-auto text-[10px] font-black text-blue-600 tracking-widest uppercase bg-blue-50 px-3 py-1 rounded-xl">All 5 Sections</span>
                            </div>

                            {/* Hero */}
                            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                                <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Hero Section</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Badge (EN)"><input className={inputCls()} value={content.sectionMeta?.heroBadge ?? ''} onChange={e => updateMeta('heroBadge', e.target.value)} /></Field>
                                    <Field label="Badge (AM)"><input className={inputCls(true)} value={content.sectionMeta?.heroBadgeAm ?? ''} onChange={e => updateMeta('heroBadgeAm', e.target.value)} /></Field>
                                </div>
                            </div>

                            {/* Strategic Framework */}
                            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                                <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Strategic Framework Section</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Badge (EN)"><input className={inputCls()} value={content.sectionMeta?.frameworkBadge ?? ''} onChange={e => updateMeta('frameworkBadge', e.target.value)} /></Field>
                                    <Field label="Badge (AM)"><input className={inputCls(true)} value={content.sectionMeta?.frameworkBadgeAm ?? ''} onChange={e => updateMeta('frameworkBadgeAm', e.target.value)} /></Field>
                                    <Field label="Title (EN)"><input className={inputCls()} value={content.sectionMeta?.frameworkTitle ?? ''} onChange={e => updateMeta('frameworkTitle', e.target.value)} /></Field>
                                    <Field label="Title (AM)"><input className={inputCls(true)} value={content.sectionMeta?.frameworkTitleAm ?? ''} onChange={e => updateMeta('frameworkTitleAm', e.target.value)} /></Field>
                                    <Field label="Highlighted Word (EN)"><input className={inputCls()} value={content.sectionMeta?.frameworkHighlight ?? ''} onChange={e => updateMeta('frameworkHighlight', e.target.value)} /></Field>
                                    <Field label="Highlighted Word (AM)"><input className={inputCls(true)} value={content.sectionMeta?.frameworkHighlightAm ?? ''} onChange={e => updateMeta('frameworkHighlightAm', e.target.value)} /></Field>
                                </div>
                            </div>

                            {/* Operations & Governance */}
                            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                                <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Operations & Governance Section</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Badge (EN)"><input className={inputCls()} value={content.sectionMeta?.opsBadge ?? ''} onChange={e => updateMeta('opsBadge', e.target.value)} /></Field>
                                    <Field label="Badge (AM)"><input className={inputCls(true)} value={content.sectionMeta?.opsBadgeAm ?? ''} onChange={e => updateMeta('opsBadgeAm', e.target.value)} /></Field>
                                    <Field label="Title (EN)"><input className={inputCls()} value={content.sectionMeta?.opsTitle ?? ''} onChange={e => updateMeta('opsTitle', e.target.value)} /></Field>
                                    <Field label="Title (AM)"><input className={inputCls(true)} value={content.sectionMeta?.opsTitleAm ?? ''} onChange={e => updateMeta('opsTitleAm', e.target.value)} /></Field>
                                    <Field label="Highlighted Word (EN)"><input className={inputCls()} value={content.sectionMeta?.opsHighlight ?? ''} onChange={e => updateMeta('opsHighlight', e.target.value)} /></Field>
                                    <Field label="Highlighted Word (AM)"><input className={inputCls(true)} value={content.sectionMeta?.opsHighlightAm ?? ''} onChange={e => updateMeta('opsHighlightAm', e.target.value)} /></Field>
                                </div>
                                <Field label="Subtitle (EN)"><textarea rows={2} className={textareaCls()} value={content.sectionMeta?.opsSubtitle ?? ''} onChange={e => updateMeta('opsSubtitle', e.target.value)} /></Field>
                                <Field label="Subtitle (AM)"><textarea rows={2} className={textareaCls(true)} value={content.sectionMeta?.opsSubtitleAm ?? ''} onChange={e => updateMeta('opsSubtitleAm', e.target.value)} /></Field>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default AboutManager;
