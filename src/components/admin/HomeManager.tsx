import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Save, Layout, Target, Users, Globe, Activity, Plus, Trash2,
    Rocket, Cpu, Building, GraduationCap, Settings, Newspaper,
    Brain, Shield, Building2
} from 'lucide-react';
import { homeService, type HomeContent, type HeroSlide, type HomePartner, type RDWork } from '../../services/homeService';
import { brandService, type BrandContent } from '../../services/brandService';
import ImageUpload from '../common/ImageUpload';

const HomeManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [content, setContent] = useState<HomeContent | null>(null);
    const [brand, setBrand] = useState<BrandContent | null>(null);
    const [activeSection, setActiveSection] = useState<'hero' | 'rd' | 'strategy' | 'partners' | 'feedback' | 'tamrit' | 'labels' | 'identity' | 'pillars'>('hero');
    const [activeLang, setActiveLang] = useState<'EN' | 'AM'>('EN');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const [homeData, brandData] = await Promise.all([
                homeService.getHomeContent(),
                brandService.getBrandContent()
            ]);
            setContent(homeData);
            setBrand(brandData);
        };
        fetchData();
    }, []);

    const handleSave = async () => {
        if (!content) return;
        setIsSaving(true);
        try {
            await Promise.all([
                homeService.updateHomeContent(content),
                brand && brandService.updateBrandContent(brand)
            ]);
            setIsSaving(false);
            toast.success("Updated successfully");
        } catch (error) {
            console.error("Failed to update home content", error);
            toast.error("Failed to update home content");
            setIsSaving(false);
        }
    };

    const updateHeader = (field: string, value: string | number) => {
        if (!content) return;
        setContent({
            ...content,
            strategy: { ...content.strategy, [field]: value }
        });
    };

    const updateFeedback = (field: string, value: string | number) => {
        if (!content) return;
        setContent({
            ...content,
            feedback: { ...content.feedback, [field]: value }
        });
    };


    const updateLabel = (field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            labels: { ...(content.labels || { updatesTitle: '', updatesTitleAm: '', rdBadge: '', rdBadgeAm: '' }), [field]: value }
        });
    };

    const addSlide = () => {
        if (!content) return;
        const newSlide: HeroSlide = {
            id: `hero-${Date.now()}`,
            title: "New Initiative",
            titleAm: "አዲሱ ተነሳሽነት",
            subtitle: "Enter description here...",
            subtitleAm: "መግለጫ እዚህ ያስገቡ...",
            image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=90&w=1600",
            accent: "text-blue-500"
        };
        setContent({ ...content, heroSlides: [...content.heroSlides, newSlide] });
    };

    const updateSlide = (id: string, field: keyof HeroSlide, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            heroSlides: content.heroSlides.map(s => s.id === id ? { ...s, [field]: value } : s)
        });
    };

    const deleteSlide = (id: string) => {
        if (!content) return;
        setContent({ ...content, heroSlides: content.heroSlides.filter(s => s.id !== id) });
    };

    const addPartner = () => {
        if (!content) return;
        const newPartner: HomePartner = {
            id: `p-${Date.now()}`,
            name: "New Partner",
            nameAm: "አዲስ አጋር",
            logoType: 'Cpu'
        };
        setContent({ ...content, partners: [...content.partners, newPartner] });
    };

    const updatePartner = (id: string, field: keyof HomePartner, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            partners: content.partners.map(p => p.id === id ? { ...p, [field]: value } : p)
        });
    };

    const deletePartner = (id: string) => {
        if (!content) return;
        setContent({ ...content, partners: content.partners.filter(p => p.id !== id) });
    };

    const addHeadline = () => {
        if (!content) return;
        const newHeadline = {
            id: `h-${Date.now()}`,
            text: "New intelligence update",
            textAm: "አዲስ የመረጃ ዝመና"
        };
        setContent({ ...content, headlines: [...content.headlines, newHeadline] });
    };

    const updateHeadline = (id: string, field: 'text' | 'textAm', value: string) => {
        if (!content) return;
        setContent({
            ...content,
            headlines: content.headlines.map(h => h.id === id ? { ...h, [field]: value } : h)
        });
    };

    const deleteHeadline = (id: string) => {
        if (!content) return;
        setContent({ ...content, headlines: content.headlines.filter(h => h.id !== id) });
    };

    const addRDWork = () => {
        if (!content) return;
        const newWork: RDWork = {
            id: `rd-${Date.now()}`,
            title: "New Research Initiative",
            titleAm: "አዲስ የምርምር ተነሳሽነት",
            tag: "General",
            tagAm: "ጠቅላላ",
            description: "Enter project summary here...",
            descriptionAm: "የፕሮጀክት ማጠቃለያ እዚህ ያስገቡ..."
        };
        setContent({ ...content, rdWorks: [...content.rdWorks, newWork] });
    };

    const updateRDWork = (id: string, field: keyof RDWork, value: string) => {
        if (!content || readOnly) return;
        setContent({
            ...content,
            rdWorks: content.rdWorks.map(w => w.id === id ? { ...w, [field]: value } : w)
        });
    };

    const deleteRDWork = (id: string) => {
        if (!content) return;
        setContent({ ...content, rdWorks: content.rdWorks.filter(w => w.id !== id) });
    };

    const updatePillar = (id: string, field: string, value: string) => {
        if (!content) return;
        setContent({
            ...content,
            heroPillars: (content.heroPillars || []).map(p => p.id === id ? { ...p, [field]: value } : p)
        });
    };

    if (!content) return null;

    const isAmharic = activeLang === 'AM';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
                <div>
                    <h2 className="text-2xl font-black text-[#111111] tracking-tighter uppercase">Home Page Editor</h2>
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
                {[
                    { id: 'hero', label: 'Hero Banner' },
                    { id: 'rd', label: 'Research Hub' },
                    { id: 'tamrit', label: 'Tamrit Program' },
                    { id: 'strategy', label: 'Institutional Vision' },
                    { id: 'partners', label: 'Partners' },
                    { id: 'feedback', label: 'Testimonials' },
                    { id: 'pillars', label: 'Institutional Pillars' },
                    { id: 'identity', label: 'Brand Identity' },
                    { id: 'labels',   label: 'Page Labels' }
                ].map((tab) => (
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

                    {activeSection === 'pillars' && (
                        <div className="space-y-8">
                            <div className="flex items-center space-x-6 bg-gray-50/50 p-8 rounded-2xl border border-gray-100 mb-10">
                                <Target className="h-8 w-8 text-blue-600" />
                                <div>
                                    <h3 className="text-xl font-black text-[#111111] uppercase italic tracking-tighter italic">Institutional <span className="text-blue-600">Pillars</span></h3>
                                    <p className="text-[9px] font-bold text-gray-400 tracking-[0.3em] uppercase mt-1">Core Organizational Values & Focus Areas</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {(content.heroPillars || []).map((pillar, idx) => (
                                    <div key={pillar.id} className="p-8 bg-gray-50 rounded-2xl border border-gray-100 space-y-6">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Pillar 0{idx + 1}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Title (EN)</label>
                                                <input
                                                    type="text"
                                                    value={pillar.en}
                                                    onChange={(e) => updatePillar(pillar.id, 'en', e.target.value)}
                                                    className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[11px] font-black outline-none focus:ring-1 focus:ring-blue-600/30"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Title (AM)</label>
                                                <input
                                                    type="text"
                                                    value={pillar.am}
                                                    onChange={(e) => updatePillar(pillar.id, 'am', e.target.value)}
                                                    className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[11px] font-black Amharic-font outline-none focus:ring-1 focus:ring-blue-600/30"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Icon Type (Lucide Name)</label>
                                            <select
                                                value={pillar.iconType}
                                                onChange={(e) => updatePillar(pillar.id, 'iconType', e.target.value)}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[11px] font-black outline-none focus:ring-1 focus:ring-blue-600/30"
                                            >
                                                <option value="FlaskConical">FlaskConical</option>
                                                <option value="Microscope">Microscope</option>
                                                <option value="BookOpen">BookOpen</option>
                                                <option value="TrendingUp">TrendingUp</option>
                                                <option value="Cpu">Cpu</option>
                                                <option value="Globe">Globe</option>
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeSection === 'identity' && brand && (
                        <div className="space-y-10">
                            <div className="flex items-center space-x-6 bg-gray-50/50 p-8 rounded-2xl border border-gray-100 mb-10">
                                <Building2 className="h-8 w-8 text-blue-600" />
                                <div>
                                    <h3 className="text-xl font-black text-[#111111] uppercase italic tracking-tighter">Brand <span className="text-blue-600">Identity</span></h3>
                                    <p className="text-[9px] font-bold text-gray-400 tracking-[0.3em] uppercase mt-1">Global Institutional Branding & Core Identifiers</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-6">
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Primary Branding</h4>
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Company Name (EN)</label>
                                        <input
                                            type="text"
                                            value={brand.companyName}
                                            onChange={(e) => setBrand({ ...brand, companyName: e.target.value })}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black outline-none focus:ring-1 focus:ring-blue-600/30"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Company Name (AM)</label>
                                        <input
                                            type="text"
                                            value={brand.companyNameAm}
                                            onChange={(e) => setBrand({ ...brand, companyNameAm: e.target.value })}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black Amharic-font outline-none focus:ring-1 focus:ring-blue-600/30"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Visual & Abbreviations</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-4">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Abbr (e.g. CCI)</label>
                                            <input
                                                type="text"
                                                value={brand.abbreviation}
                                                onChange={(e) => setBrand({ ...brand, abbreviation: e.target.value })}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black outline-none focus:ring-1 focus:ring-blue-600/30"
                                            />
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Abbr Alt (e.g. IRDC)</label>
                                            <input
                                                type="text"
                                                value={brand.abbreviationAlt}
                                                onChange={(e) => setBrand({ ...brand, abbreviationAlt: e.target.value })}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black outline-none focus:ring-1 focus:ring-blue-600/30"
                                            />
                                        </div>
                                    </div>
                                    <ImageUpload
                                        label="Corporate Logo"
                                        value={brand.logoUrl}
                                        onChange={(url) => setBrand({ ...brand, logoUrl: url })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-gray-100">
                                <div className="space-y-6">
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Institutional Hierarchy</h4>
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Parent Org (EN)</label>
                                        <input
                                            type="text"
                                            value={brand.parentOrg}
                                            onChange={(e) => setBrand({ ...brand, parentOrg: e.target.value })}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black outline-none focus:ring-1 focus:ring-blue-600/30"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Parent Org (AM)</label>
                                        <input
                                            type="text"
                                            value={brand.parentOrgAm}
                                            onChange={(e) => setBrand({ ...brand, parentOrgAm: e.target.value })}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black Amharic-font outline-none focus:ring-1 focus:ring-blue-600/30"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Slogan & Taglines</h4>
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Tagline (EN)</label>
                                        <input
                                            type="text"
                                            value={brand.tagline}
                                            onChange={(e) => setBrand({ ...brand, tagline: e.target.value })}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black outline-none focus:ring-1 focus:ring-blue-600/30"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Tagline (AM)</label>
                                        <input
                                            type="text"
                                            value={brand.taglineAm}
                                            onChange={(e) => setBrand({ ...brand, taglineAm: e.target.value })}
                                            className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-black Amharic-font outline-none focus:ring-1 focus:ring-blue-600/30"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'tamrit' && (
                        <div className="space-y-8">
                            <div className="flex items-center space-x-6 bg-gray-50/50 p-8 rounded-2xl border border-gray-100 mb-10">
                                <Rocket className="h-8 w-8 text-blue-600" />
                                <div>
                                    <h3 className="text-xl font-black text-[#111111] uppercase italic tracking-tighter italic">Ethiopia Tamrit <span className="text-blue-600">Protocol</span></h3>
                                    <p className="text-[9px] font-bold text-gray-400 tracking-[0.3em] uppercase mt-1">Industrial Production National Initiative</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                <div className="lg:col-span-4">
                                    <ImageUpload
                                        label="Section Image"
                                        value={content.ethiopiaTamrit.imageUrl || ''}
                                        onChange={(val) => setContent({ ...content, ethiopiaTamrit: { ...content.ethiopiaTamrit, imageUrl: val } })}
                                    />
                                </div>

                                <div className="lg:col-span-8 space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Section Title</label>
                                            <input
                                                type="text"
                                                value={isAmharic ? content.ethiopiaTamrit.titleAm : content.ethiopiaTamrit.title}
                                                onChange={(e) => setContent({ ...content, ethiopiaTamrit: { ...content.ethiopiaTamrit, [isAmharic ? 'titleAm' : 'title']: e.target.value } })}
                                                readOnly={readOnly}
                                                className={`w-full bg-gray-50 border border-gray-100 rounded-2xl p-6 text-sm font-black text-[#111111] uppercase tracking-tight focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Phase Status / Tagline</label>
                                            <input
                                                type="text"
                                                value={isAmharic ? content.ethiopiaTamrit.subtitleAm : content.ethiopiaTamrit.subtitle}
                                                onChange={(e) => setContent({ ...content, ethiopiaTamrit: { ...content.ethiopiaTamrit, [isAmharic ? 'subtitleAm' : 'subtitle']: e.target.value } })}
                                                readOnly={readOnly}
                                                className={`w-full bg-gray-50 border border-gray-100 rounded-2xl p-6 text-sm font-black text-blue-600 uppercase tracking-widest focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Description</label>
                                        <textarea
                                            rows={4}
                                            value={isAmharic ? content.ethiopiaTamrit.descriptionAm : content.ethiopiaTamrit.description}
                                            onChange={(e) => setContent({ ...content, ethiopiaTamrit: { ...content.ethiopiaTamrit, [isAmharic ? 'descriptionAm' : 'description']: e.target.value } })}
                                            readOnly={readOnly}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-2xl p-6 text-sm font-bold text-gray-500 leading-relaxed resize-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Button Label</label>
                                        <input
                                            type="text"
                                            value={isAmharic ? content.ethiopiaTamrit.buttonTextAm : content.ethiopiaTamrit.buttonText}
                                            onChange={(e) => setContent({ ...content, ethiopiaTamrit: { ...content.ethiopiaTamrit, [isAmharic ? 'buttonTextAm' : 'buttonText']: e.target.value } })}
                                            readOnly={readOnly}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-2xl p-6 text-xs font-black text-[#111111] uppercase tracking-[0.2em] focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'hero' && (
                        <div className="space-y-8">
                            <div className="flex justify-between items-center bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                                <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center">
                                    <Layout className="h-5 w-5 mr-4" /> Hero Slides
                                </h3>
                                <button
                                    onClick={addSlide}
                                    className="flex items-center space-x-3 px-8 py-3.5 bg-blue-600 text-white rounded-2xl text-[10px] font-black tracking-widest hover:bg-blue-700 transition-all uppercase shadow-lg shadow-blue-600/20"
                                >
                                    <Plus className="h-4 w-4" /> <span>Add Slide</span>
                                </button>
                            </div>

                            <div className="space-y-8">
                                {content.heroSlides.map((slide, idx) => (
                                    <div key={slide.id} className="relative p-10 bg-gray-50 border border-gray-100 rounded-2xl group hover:bg-white hover:shadow-2xl transition-all">
                                        <div className="absolute top-8 right-8 flex space-x-3 z-10">
                                            <span className="h-10 px-4 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-[10px] font-black text-gray-400 uppercase tracking-widest shadow-sm">SLIDE-0{idx + 1}</span>
                                            <button
                                                onClick={() => deleteSlide(slide.id)}
                                                className="h-10 w-10 bg-white text-red-500 rounded-xl flex items-center justify-center hover:bg-red-50 transition-all shadow-sm border border-gray-100"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-0">
                                            <div className="lg:col-span-4">
                                                <ImageUpload
                                                    label="Slide Image"
                                                    value={slide.image}
                                                    onChange={(val) => updateSlide(slide.id, 'image', val)}
                                                    className="scale-90"
                                                />
                                            </div>
                                            <div className="lg:col-span-8 space-y-6">
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Main Heading</label>
                                                    <input
                                                        type="text"
                                                        value={isAmharic ? slide.titleAm : slide.title}
                                                        onChange={(e) => updateSlide(slide.id, isAmharic ? 'titleAm' : 'title', e.target.value)}
                                                        readOnly={readOnly}
                                                        className={`w-full bg-white border border-gray-100 rounded-2xl p-6 text-lg font-black text-[#111111] uppercase italic leading-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Description</label>
                                                    <textarea
                                                        rows={2}
                                                        value={isAmharic ? slide.subtitleAm : slide.subtitle}
                                                        onChange={(e) => updateSlide(slide.id, isAmharic ? 'subtitleAm' : 'subtitle', e.target.value)}
                                                        readOnly={readOnly}
                                                        className={`w-full bg-white border border-gray-100 rounded-2xl p-6 text-[13px] font-bold text-gray-500 leading-relaxed resize-none italic focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-12 border-t border-gray-100">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-[11px] font-black text-[#111111] uppercase tracking-[0.3em] flex items-center">
                                        <Newspaper className="h-5 w-5 mr-4 text-blue-600" /> Ticker Headlines
                                    </h3>
                                    <button
                                        onClick={addHeadline}
                                        className="flex items-center space-x-3 px-6 py-3 bg-gray-50 text-[#111111] border border-gray-100 rounded-xl text-[10px] font-black tracking-widest hover:bg-white hover:shadow-lg transition-all uppercase"
                                    >
                                        <Plus className="h-4 w-4" /> <span>Add Headline</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {content.headlines.map((headline, idx) => (
                                        <div key={headline.id} className="flex items-center space-x-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100 group hover:bg-white hover:shadow-lg transition-all">
                                            <span className="text-[10px] font-black text-blue-600/40 w-8 shrink-0">0{idx + 1}</span>
                                            <input
                                                type="text"
                                                value={isAmharic ? (headline.textAm || '') : (headline.text || '')}
                                                onChange={(e) => updateHeadline(headline.id, isAmharic ? 'textAm' : 'text', e.target.value)}
                                                readOnly={readOnly}
                                                className={`flex-grow bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[12px] font-bold text-[#111111] shadow-sm outline-none focus:ring-1 focus:ring-blue-600/50 ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                placeholder="Headline text..."
                                            />
                                            <button
                                                onClick={() => deleteHeadline(headline.id)}
                                                className="h-9 w-9 bg-white text-red-500 rounded-xl flex items-center justify-center hover:bg-red-50 transition-all border border-gray-100 shadow-sm"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'rd' && (
                        <div className="space-y-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-blue-50/30 p-8 rounded-2xl border border-blue-100/50">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-blue-600 tracking-widest uppercase ml-1">Section Title</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.rdTitleAm || '') : (content.rdTitle || '')}
                                        onChange={(e) => setContent({ ...content, [isAmharic ? 'rdTitleAm' : 'rdTitle']: e.target.value })}
                                        readOnly={readOnly}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-6 py-4 text-[15px] font-black text-[#111111] focus:ring-2 focus:ring-blue-600/10 outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-blue-600 tracking-widest uppercase ml-1">Section Description</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.rdDescAm || '') : (content.rdDesc || '')}
                                        onChange={(e) => setContent({ ...content, [isAmharic ? 'rdDescAm' : 'rdDesc']: e.target.value })}
                                        readOnly={readOnly}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-6 py-4 text-[13px] font-bold text-gray-500 focus:ring-2 focus:ring-blue-600/10 outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-between items-center bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                                <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center">
                                    <Cpu className="h-5 w-5 mr-4 text-blue-600" /> {isAmharic ? content.rdTitleAm : content.rdTitle}
                                </h3>
                                <button
                                    onClick={addRDWork}
                                    className="flex items-center space-x-3 px-8 py-3.5 bg-[#111111] text-white rounded-2xl text-[10px] font-black tracking-widest hover:bg-blue-600 transition-all uppercase shadow-lg shadow-gray-200"
                                >
                                    <Plus className="h-4 w-4" /> <span>Add Project</span>
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Button Text (e.g. View Project)</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.viewProjectTextAm || '') : (content.viewProjectText || '')}
                                        onChange={(e) => setContent({ ...content, [isAmharic ? 'viewProjectTextAm' : 'viewProjectText']: e.target.value })}
                                        readOnly={readOnly}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-xs font-bold focus:ring-1 focus:ring-blue-600/30 outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {content.rdWorks.map((work) => (
                                    <div key={work.id} className="p-8 bg-gray-50 rounded-2xl border border-gray-100 relative group overflow-hidden hover:bg-white hover:shadow-2xl transition-all">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-3xl pointer-events-none transition-all"></div>
                                        <button
                                            onClick={() => deleteRDWork(work.id)}
                                            className="absolute top-6 right-6 h-10 w-10 bg-white text-red-500 rounded-xl flex items-center justify-center hover:bg-red-50 transition-all shadow-md border border-gray-100 opacity-0 group-hover:opacity-100 z-10"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                        <div className="space-y-6 relative z-0">
                                            <div className="flex gap-4">
                                                <div className="flex-grow space-y-2">
                                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Identity</label>
                                                    <input
                                                        type="text"
                                                        value={isAmharic ? (work.titleAm || '') : (work.title || '')}
                                                        onChange={(e) => updateRDWork(work.id, isAmharic ? 'titleAm' : 'title', e.target.value)}
                                                        readOnly={readOnly}
                                                        className={`w-full bg-white border border-gray-100 shadow-sm rounded-xl px-5 py-3 text-sm font-black text-[#111111] focus:ring-1 focus:ring-blue-600/30 outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                    />
                                                </div>
                                                <div className="w-1/3 space-y-2">
                                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Class</label>
                                                    <input
                                                        type="text"
                                                        value={isAmharic ? (work.tagAm || '') : (work.tag || '')}
                                                        onChange={(e) => updateRDWork(work.id, isAmharic ? 'tagAm' : 'tag', e.target.value)}
                                                        readOnly={readOnly}
                                                        className={`w-full bg-white border border-gray-100 shadow-sm rounded-xl px-5 py-3 text-[11px] font-black text-blue-600 uppercase focus:ring-1 focus:ring-blue-600/30 outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Description</label>
                                                <textarea
                                                    rows={4}
                                                    value={isAmharic ? (work.descriptionAm || '') : (work.description || '')}
                                                    onChange={(e) => updateRDWork(work.id, isAmharic ? 'descriptionAm' : 'description', e.target.value)}
                                                    readOnly={readOnly}
                                                    className={`w-full bg-white border border-gray-100 shadow-sm rounded-2xl px-5 py-4 text-[13px] font-bold text-gray-500 leading-relaxed resize-none focus:ring-1 focus:ring-blue-600/30 outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeSection === 'strategy' && (
                        <div className="space-y-12">
                            <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center">
                                <Target className="h-5 w-5 mr-4 text-blue-600" /> Strategy Section
                            </h3>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Tag / Label</label>
                                        <input
                                            type="text"
                                            value={isAmharic ? (content.strategy.missionDirectiveAm || '') : (content.strategy.missionDirective || '')}
                                            onChange={(e) => updateHeader(isAmharic ? 'missionDirectiveAm' : 'missionDirective', e.target.value)}
                                            readOnly={readOnly}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-3.5 text-[11px] font-black text-blue-600 uppercase outline-none focus:ring-1 focus:ring-blue-600/30 ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Strategic Title</label>
                                        <input
                                            type="text"
                                            value={isAmharic ? (content.strategy.titleAm || '') : (content.strategy.title || '')}
                                            onChange={(e) => updateHeader(isAmharic ? 'titleAm' : 'title', e.target.value)}
                                            readOnly={readOnly}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-2xl font-black text-[#111111] leading-none outline-none focus:ring-1 focus:ring-blue-600/30 ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Summary</label>
                                        <textarea
                                            rows={4}
                                            value={isAmharic ? (content.strategy.descAm || '') : (content.strategy.desc || '')}
                                            onChange={(e) => updateHeader(isAmharic ? 'descAm' : 'desc', e.target.value)}
                                            readOnly={readOnly}
                                            className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-sm font-bold text-gray-600 leading-relaxed resize-none outline-none focus:ring-1 focus:ring-blue-600/30 ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="p-6 bg-blue-50/50 rounded-3xl border border-blue-100/30 space-y-4">
                                            <div className="flex items-center space-x-3 text-blue-600 mb-2">
                                                <Brain className="h-4 w-4" />
                                                <span className="text-[9px] font-black uppercase tracking-[0.2em]">Scientific Hub</span>
                                            </div>
                                            <div className="flex gap-4 items-center">
                                                <select
                                                    value={content.strategy.aiIconType || 'FlaskConical'}
                                                    onChange={(e) => updateHeader('aiIconType', e.target.value)}
                                                    className="w-1/3 bg-white border border-gray-100 rounded-xl px-2 py-2 text-[10px] font-black outline-none"
                                                >
                                                    <option value="FlaskConical">Flask</option>
                                                    <option value="Cpu">CPU</option>
                                                    <option value="Brain">Brain</option>
                                                    <option value="Leaf">Leaf</option>
                                                </select>
                                                <input
                                                    type="text"
                                                    value={isAmharic ? (content.strategy.aiTitleAm || '') : (content.strategy.aiTitle || '')}
                                                    onChange={(e) => updateHeader(isAmharic ? 'aiTitleAm' : 'aiTitle', e.target.value)}
                                                    readOnly={readOnly}
                                                    className={`flex-grow bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[12px] font-black text-[#111111] outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                />
                                            </div>
                                            <textarea
                                                rows={3}
                                                value={isAmharic ? (content.strategy.aiDescAm || '') : (content.strategy.aiDesc || '')}
                                                onChange={(e) => updateHeader(isAmharic ? 'aiDescAm' : 'aiDesc', e.target.value)}
                                                readOnly={readOnly}
                                                className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-[11px] font-bold text-gray-500 leading-relaxed resize-none outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                        <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 space-y-4">
                                            <div className="flex items-center space-x-3 text-[#111111] mb-2">
                                                <Settings className="h-4 w-4" />
                                                <span className="text-[9px] font-black uppercase tracking-[0.2em]">Technical Backbone</span>
                                            </div>
                                            <div className="flex gap-4 items-center">
                                                <select
                                                    value={content.strategy.dataIconType || 'Cpu'}
                                                    onChange={(e) => updateHeader('dataIconType', e.target.value)}
                                                    className="w-1/3 bg-white border border-gray-100 rounded-xl px-2 py-2 text-[10px] font-black outline-none"
                                                >
                                                    <option value="Cpu">CPU</option>
                                                    <option value="Settings">Settings</option>
                                                    <option value="Activity">Activity</option>
                                                    <option value="Shield">Shield</option>
                                                </select>
                                                <input
                                                    type="text"
                                                    value={isAmharic ? (content.strategy.dataTitleAm || '') : (content.strategy.dataTitle || '')}
                                                    onChange={(e) => updateHeader(isAmharic ? 'dataTitleAm' : 'dataTitle', e.target.value)}
                                                    readOnly={readOnly}
                                                    className={`flex-grow bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-[12px] font-black text-[#111111] outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                />
                                            </div>
                                            <textarea
                                                rows={3}
                                                value={isAmharic ? (content.strategy.dataDescAm || '') : (content.strategy.dataDesc || '')}
                                                onChange={(e) => updateHeader(isAmharic ? 'dataDescAm' : 'dataDesc', e.target.value)}
                                                readOnly={readOnly}
                                                className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-[11px] font-bold text-gray-500 leading-relaxed resize-none outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 bg-white/50 p-6 rounded-3xl border border-gray-100">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase">Explore Button Text</label>
                                            <input
                                                type="text"
                                                value={isAmharic ? (content.strategy.exploreRoadmapTextAm || '') : (content.strategy.exploreRoadmapText || '')}
                                                onChange={(e) => updateHeader(isAmharic ? 'exploreRoadmapTextAm' : 'exploreRoadmapText', e.target.value)}
                                                readOnly={readOnly}
                                                className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[11px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase">Phase Status Label</label>
                                            <input
                                                type="text"
                                                value={isAmharic ? (content.strategy.phaseLabelAm || '') : (content.strategy.phaseLabel || '')}
                                                onChange={(e) => updateHeader(isAmharic ? 'phaseLabelAm' : 'phaseLabel', e.target.value)}
                                                readOnly={readOnly}
                                                className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[11px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase">Research Hub Label</label>
                                            <input
                                                type="text"
                                                value={isAmharic ? (content.strategy.aiModuleLabelAm || '') : (content.strategy.aiModuleLabel || '')}
                                                onChange={(e) => updateHeader(isAmharic ? 'aiModuleLabelAm' : 'aiModuleLabel', e.target.value)}
                                                readOnly={readOnly}
                                                className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[11px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase">Technical Backbone Label</label>
                                            <input
                                                type="text"
                                                value={isAmharic ? (content.strategy.dataFabricLabelAm || '') : (content.strategy.dataFabricLabel || '')}
                                                onChange={(e) => updateHeader(isAmharic ? 'dataFabricLabelAm' : 'dataFabricLabel', e.target.value)}
                                                readOnly={readOnly}
                                                className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[11px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8 flex flex-col justify-between">
                                    <div className="p-8 bg-gray-50 rounded-3xl border border-gray-100 shadow-inner">
                                        <ImageUpload
                                            label="Strategy Image"
                                            value={content.strategy.imageUrl}
                                            onChange={(val) => updateHeader('imageUrl', val)}
                                            className="scale-95"
                                        />
                                    </div>
                                    <div className="p-10 bg-[#111111] rounded-2xl text-white relative overflow-hidden shadow-2xl">
                                        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 blur-[80px]"></div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-center mb-6">
                                                <label className="text-[10px] font-black text-blue-500 tracking-[0.3em] uppercase">Phase Completion %</label>
                                                <span className="text-3xl font-black italic">{content.strategy.phaseProgress}%</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                value={content.strategy.phaseProgress || 0}
                                                onChange={(e) => updateHeader('phaseProgress', parseInt(e.target.value))}
                                                disabled={readOnly}
                                                className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-blue-600 disabled:opacity-50"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'partners' && (
                        <div className="space-y-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-blue-50/30 p-8 rounded-2xl border border-blue-100/50">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-blue-600 tracking-widest uppercase ml-1">Tag / Label</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.alliancesTitleAm || '') : (content.alliancesTitle || '')}
                                        onChange={(e) => setContent({ ...content, [isAmharic ? 'alliancesTitleAm' : 'alliancesTitle']: e.target.value })}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-6 py-4 text-[13px] font-black text-blue-600 uppercase outline-none focus:ring-2 focus:ring-blue-600/10 ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-blue-600 tracking-widest uppercase ml-1">Section Title</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.alliancesSubtitleAm || '') : (content.alliancesSubtitle || '')}
                                        onChange={(e) => setContent({ ...content, [isAmharic ? 'alliancesSubtitleAm' : 'alliancesSubtitle']: e.target.value })}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-6 py-4 text-[15px] font-black text-[#111111] uppercase italic outline-none focus:ring-2 focus:ring-blue-600/10 ${isAmharic ? 'Amharic-font' : ''}`}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-between items-center bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                                <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center">
                                    <Users className="h-5 w-5 mr-4 text-blue-600" /> {isAmharic ? content.alliancesSubtitleAm : content.alliancesSubtitle}
                                </h3>
                                <button
                                    onClick={addPartner}
                                    className="flex items-center space-x-3 px-8 py-3.5 bg-[#111111] text-white rounded-2xl text-[10px] font-black tracking-widest hover:bg-blue-600 transition-all uppercase shadow-lg shadow-gray-200"
                                >
                                    <Plus className="h-4 w-4" /> <span>Add Node</span>
                                </button>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                {content.partners.map((partner) => (
                                    <div key={partner.id} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 relative group text-center hover:bg-white hover:shadow-xl transition-all">
                                        <button
                                            onClick={() => deletePartner(partner.id)}
                                            className="absolute -top-2 -right-2 h-8 w-8 bg-white text-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-50 transition-all shadow-lg border border-gray-100 z-10"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>

                                        <div className="mb-6">
                                            {partner.logoImage ? (
                                                <img src={partner.logoImage} className="h-12 w-full object-contain mx-auto" alt="" />
                                            ) : (
                                                <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-gray-100 mx-auto group-hover:scale-110 transition-transform">
                                                    {partner.logoType === 'Cpu' && <Cpu className="h-6 w-6" />}
                                                    {partner.logoType === 'Building' && <Building className="h-6 w-6" />}
                                                    {partner.logoType === 'GraduationCap' && <GraduationCap className="h-6 w-6" />}
                                                    {partner.logoType === 'Settings' && <Settings className="h-6 w-6" />}
                                                    {partner.logoType === 'Globe' && <Globe className="h-6 w-6" />}
                                                    {partner.logoType === 'Rocket' && <Rocket className="h-6 w-6" />}
                                                </div>
                                            )}
                                        </div>
                                        <input
                                            type="text"
                                            value={isAmharic ? (partner.nameAm || '') : (partner.name || '')}
                                            onChange={(e) => updatePartner(partner.id, isAmharic ? 'nameAm' : 'name', e.target.value)}
                                            readOnly={readOnly}
                                            className={`w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-[10.5px] font-black text-[#111111] uppercase text-center mb-4 transition-all focus:ring-1 focus:ring-blue-600/30 outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                            placeholder="Name"
                                        />
                                        <ImageUpload
                                            value={partner.logoImage}
                                            onChange={(val) => updatePartner(partner.id, 'logoImage', val)}
                                            className="scale-75 origin-top"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {activeSection === 'feedback' && (
                        <div className="space-y-10">
                            <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center">
                                <Activity className="h-5 w-5 mr-4 text-blue-600" /> Feedback Section
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Section Title</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.feedback.titleAm || '') : (content.feedback.title || '')}
                                        onChange={(e) => updateFeedback(isAmharic ? 'titleAm' : 'title', e.target.value)}
                                        readOnly={readOnly}
                                        className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-xl font-black text-[#111111] outline-none focus:ring-1 focus:ring-blue-600/30 ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Rate Us Label</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.feedback.rateUsAm || '') : (content.feedback.rateUs || '')}
                                        onChange={(e) => updateFeedback(isAmharic ? 'rateUsAm' : 'rateUs', e.target.value)}
                                        readOnly={readOnly}
                                        className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-[13px] font-bold text-gray-500 uppercase tracking-widest outline-none focus:ring-1 focus:ring-blue-600/30 ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50/50 p-6 rounded-3xl border border-gray-100">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-gray-400 uppercase">Name Label</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.feedback.fullNameLabelAm || '') : (content.feedback.fullNameLabel || '')}
                                        onChange={(e) => updateFeedback(isAmharic ? 'fullNameLabelAm' : 'fullNameLabel', e.target.value)}
                                        readOnly={readOnly}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-gray-400 uppercase">Email Label</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.feedback.emailLabelAm || '') : (content.feedback.emailLabel || '')}
                                        onChange={(e) => updateFeedback(isAmharic ? 'emailLabelAm' : 'emailLabel', e.target.value)}
                                        readOnly={readOnly}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-gray-400 uppercase">Message Label</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.feedback.messageLabelAm || '') : (content.feedback.messageLabel || '')}
                                        onChange={(e) => updateFeedback(isAmharic ? 'messageLabelAm' : 'messageLabel', e.target.value)}
                                        readOnly={readOnly}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-gray-400 uppercase">Submit Text</label>
                                    <input
                                        type="text"
                                        value={isAmharic ? (content.feedback.submitButtonTextAm || '') : (content.feedback.submitButtonText || '')}
                                        onChange={(e) => updateFeedback(isAmharic ? 'submitButtonTextAm' : 'submitButtonText', e.target.value)}
                                        readOnly={readOnly}
                                        className={`w-full bg-white border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-black outline-none ${isAmharic ? 'Amharic-font' : ''} ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    />
                                </div>
                            </div>

                            <div className="p-12 bg-blue-600 rounded-3xl text-white flex flex-col md:flex-row items-center justify-between relative overflow-hidden shadow-2xl">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[100px] pointer-events-none"></div>
                                <div className="relative z-10 text-center md:text-left mb-8 md:mb-0">
                                    <h4 className="text-3xl font-black uppercase tracking-tighter italic leading-none mb-4">Global Preview Matrix</h4>
                                    <p className="text-blue-50 text-[14px] font-bold leading-relaxed max-w-lg opacity-80">
                                        Synchronizing these values updates the feedback interaction module across institutional digital nodes.
                                    </p>
                                </div>
                                <div className="h-24 w-24 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20">
                                    <Rocket className="h-12 w-12 text-white" />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'labels' && (
                        <div className="space-y-12">
                            <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center">
                                <Layout className="h-5 w-5 mr-4 text-blue-600" /> Section Headings & Labels
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {/* News Section */}
                                <div className="p-8 bg-gray-50 rounded-3xl border border-gray-100 space-y-6">
                                    <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">News Section (Latest Updates)</p>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase ml-1">Title (EN)</label>
                                            <input
                                                type="text"
                                                value={content.labels?.updatesTitle || ''}
                                                onChange={(e) => updateLabel('updatesTitle', e.target.value)}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-5 py-3 text-sm font-black text-[#111111] outline-none focus:ring-1 focus:ring-blue-600/30 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase ml-1">Title (AM)</label>
                                            <input
                                                type="text"
                                                value={content.labels?.updatesTitleAm || ''}
                                                onChange={(e) => updateLabel('updatesTitleAm', e.target.value)}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-5 py-3 text-sm font-black text-[#111111] Amharic-font outline-none focus:ring-1 focus:ring-blue-600/30 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* R&D Section */}
                                <div className="p-8 bg-gray-50 rounded-3xl border border-gray-100 space-y-6">
                                    <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase ml-1">Research Hub Badge</p>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase ml-1">Badge Text (EN)</label>
                                            <input
                                                type="text"
                                                value={content.labels?.rdBadge || ''}
                                                onChange={(e) => updateLabel('rdBadge', e.target.value)}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-5 py-3 text-sm font-black text-[#111111] outline-none focus:ring-1 focus:ring-blue-600/30 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 tracking-widest uppercase ml-1">Badge Text (AM)</label>
                                            <input
                                                type="text"
                                                value={content.labels?.rdBadgeAm || ''}
                                                onChange={(e) => updateLabel('rdBadgeAm', e.target.value)}
                                                className="w-full bg-white border border-gray-100 rounded-xl px-5 py-3 text-sm font-black text-[#111111] Amharic-font outline-none focus:ring-1 focus:ring-blue-600/30 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default HomeManager;
