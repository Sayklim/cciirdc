import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Calendar, MapPin, ZoomIn, X, Shield } from 'lucide-react';
import { galleryService, type GalleryContent, type GalleryItem } from '../services/galleryService';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Gallery = () => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const [content, setContent] = useState<GalleryContent | null>(null);
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

    const categories = content?.header.categories || [
        { id: 'ALL', label: 'All', labelAm: 'ሁሉም' },
        { id: 'EVENT', label: 'Events', labelAm: 'ኩነቶች' },
        { id: 'SEMINAR', label: 'Seminars', labelAm: 'ሴሚናሮች' },
        { id: 'EXHIBITION', label: 'Exhibitions', labelAm: 'ኤግዚቢሽኖች' },
        { id: 'PROJECT', label: 'Projects', labelAm: 'ፕሮጀክቶች' },
        { id: 'WORKSHOP', label: 'Workshops', labelAm: 'ወርክሾፖች' },
    ];

    useEffect(() => {
        const fetchContent = async () => {
            const data = await galleryService.getGalleryContent();
            setContent(data);
        };
        fetchContent();
        window.scrollTo(0, 0);
    }, []);

    const isReady = !!content;

    const filteredItems = (activeFilter === 'ALL'
        ? content?.items
        : content?.items.filter(item => item.category === activeFilter)) || [];

    return (
        <div className="min-h-screen bg-white">
            
            {/* ── Header Area ── */}
            <section className="relative pt-24 pb-28 lg:pt-32 lg:pb-36 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/50 to-white" />
                <div className="absolute inset-0 dot-grid opacity-50 z-0 pointer-events-none" />
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/5 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
                
                <div className="compact-container relative z-10">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="max-w-3xl"
                        >
                            <div className="badge-green mb-8">
                                <Camera className="h-3 w-3 text-emerald-700" />
                                <span className={cn('font-mono uppercase tracking-widest text-xs', isAmharic && 'Amharic-font text-xs')}>
                                    {isAmharic ? 'የጋለሪ መረጃዎች' : 'Institutional Media Archive'}
                                </span>
                            </div>

                            <h1 className={cn(
                                "font-black text-slate-900 leading-tight mb-10",
                                isAmharic ? "Amharic-font text-4xl md:text-6xl lg:text-7xl leading-[1.2]" : "text-5xl md:text-7xl lg:text-8xl tracking-tighter"
                            )}>
                                {isReady ? (pickLang(isAmharic, content.header.titleAm, content.header.title)) : "Visual Gallery"}
                            </h1>
                            <p className={cn(
                                "text-xl md:text-2xl text-slate-600 font-medium leading-relaxed max-w-xl border-l-4 border-emerald-600 pl-10",
                                isAmharic && "Amharic-font"
                            )}>
                                {isReady ? (pickLang(isAmharic, content.header.subtitleAm, content.header.subtitle)) : "Capturing the progress of industrial innovation."}
                            </p>
                        </motion.div>

                        <div className="flex flex-wrap items-center gap-2">
                            {categories.map((cat, i) => (
                                <motion.button
                                    key={cat.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    onClick={() => setActiveFilter(cat.id)}
                                    className={cn(
                                        "px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
                                        activeFilter === cat.id
                                            ? "bg-emerald-700 text-white shadow-lg"
                                            : "bg-white text-slate-500 border border-slate-100 hover:text-emerald-700 hover:border-emerald-200",
                                        isAmharic && "Amharic-font"
                                    )}
                                >
                                    {pickLang(isAmharic, cat.labelAm, cat.label)}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Gallery Grid ── */}
            <section className="py-24 relative z-10 bg-slate-50/50">
                <div className="compact-container">
                    <motion.div
                        layout
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-[380px] gap-8"
                    >
                        <AnimatePresence mode="popLayout">
                            {isReady ? filteredItems.map((item, idx) => {
                                let spanClass = "col-span-1 row-span-1";
                                if (idx % 7 === 0) spanClass = "lg:col-span-2 lg:row-span-2";
                                else if (idx % 7 === 1) spanClass = "lg:col-span-2 lg:row-span-1";
                                else if (idx % 7 === 5) spanClass = "lg:col-span-1 lg:row-span-2";
                                else if (idx % 7 === 6) spanClass = "lg:col-span-2 lg:row-span-1";

                                return (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                                        className={cn("group cursor-pointer", spanClass)}
                                        onClick={() => setSelectedImage(item)}
                                    >
                                        <div className="sci-card p-0 h-full overflow-hidden border-emerald-50 bg-slate-900 transition-all duration-700 shadow-lg hover:shadow-2xl">
                                            <div className="relative h-full overflow-hidden">
                                                <img loading="lazy" decoding="async"
                                                    src={item.imageUrl}
                                                    alt={item.title}
                                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110 opacity-70 group-hover:opacity-100"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent opacity-90" />
                                                
                                                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <span className={cn(
                                                            "px-3 py-1 bg-amber-500 text-amber-950 font-mono text-xs font-black uppercase tracking-widest rounded-lg",
                                                            isAmharic && "Amharic-font"
                                                        )}>
                                                            {categories.find(c => c.id === item.category)?.[isAmharic ? 'labelAm' : 'label']}
                                                        </span>
                                                        <span className="font-mono text-xs text-white/50 uppercase tracking-widest font-bold">{item.date}</span>
                                                    </div>
                                                    <h2 className={cn(
                                                        "text-xl lg:text-2xl font-black text-white mb-2 leading-tight group-hover:text-amber-400 transition-colors",
                                                        isAmharic && "Amharic-font"
                                                    )}>
                                                        {pickLang(isAmharic, item.titleAm, item.title)}
                                                    </h2>
                                                    <p className={cn(
                                                        "text-white text-xs leading-relaxed line-clamp-2 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 font-medium",
                                                        isAmharic && "Amharic-font text-xs leading-[1.4]"
                                                    )}>
                                                        {pickLang(isAmharic, item.descriptionAm, item.description)}
                                                    </p>
                                                </div>

                                                <div className="absolute top-8 right-8">
                                                    <div className="h-10 w-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 transform scale-0 group-hover:scale-100 transition-transform duration-500 text-white">
                                                        <ZoomIn className="h-5 w-5" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            }) : (
                                Array(4).fill(0).map((_, i) => (
                                    <div key={i} className="sci-card bg-white animate-pulse rounded-[2.5rem]" />
                                ))
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {filteredItems.length === 0 && (
                        <div className="py-40 text-center relative z-10">
                            <div className="h-20 w-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm border border-emerald-100">
                                <Camera className="h-8 w-8 text-emerald-200" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-500 uppercase tracking-tight">{isAmharic ? 'ምንም ምስል አልተገኘም' : 'Archive Empty'}</h3>
                            <p className="font-mono text-xs text-slate-500 mt-4 uppercase tracking-[0.4em] font-black">{isAmharic ? 'የፍለጋ ውጤት የለም' : 'No visual records match filter'}</p>
                        </div>
                    )}
                </div>
            </section>

            {/* ── Lightbox ── */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-emerald-950/98 flex items-center justify-center p-6 lg:p-12"
                    >
                        <motion.button
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            onClick={() => setSelectedImage(null)}
                            className="absolute top-8 right-8 h-14 w-14 bg-white/10 hover:bg-amber-500 text-white hover:text-amber-950 rounded-2xl flex items-center justify-center transition-all z-20"
                        >
                            <X className="h-7 w-7" />
                        </motion.button>

                        <div className="relative w-full max-w-7xl h-full flex flex-col lg:flex-row bg-emerald-950 rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl">
                            <div className="absolute inset-0 dot-grid opacity-10 pointer-events-none" />
                            
                            {/* Image Section */}
                            <div className="lg:w-3/5 h-[45vh] lg:h-full relative overflow-hidden bg-black/20 flex items-center justify-center">
                                <motion.img
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.5 }}
                                    src={selectedImage.imageUrl}
                                    alt={selectedImage.title}
                                    className="w-full h-full object-contain p-8 lg:p-12"
                                />
                                <div className="absolute top-10 left-10 flex items-center gap-4">
                                    <div className="h-1 lg:w-16 bg-emerald-500 rounded-full" />
                                    <span className="font-mono text-xs text-emerald-400 font-bold uppercase tracking-widest">CCIIRDC Archive</span>
                                </div>
                            </div>

                            {/* Detail Section */}
                            <div className="lg:w-2/5 p-10 lg:p-16 flex flex-col justify-center bg-emerald-950 relative border-l border-white/5">
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 }}
                                >
                                    <div className="flex items-center gap-6 mb-10">
                                        <div className="h-12 w-12 bg-emerald-800 rounded-2xl flex items-center justify-center shadow-xl border border-white/5">
                                            <Shield className="h-6 w-6 text-emerald-400" />
                                        </div>
                                        <div>
                                            <div className="font-mono text-xs text-white/30 uppercase tracking-widest mb-1 font-bold">Scientific Category</div>
                                            <span className={cn("text-xs font-black text-amber-500 uppercase tracking-widest", isAmharic && "Amharic-font")}>
                                                {categories.find(c => c.id === selectedImage.category)?.[isAmharic ? 'labelAm' : 'label']}
                                            </span>
                                        </div>
                                    </div>

                                    <h2 className={cn(
                                        "font-black text-white mb-10 leading-tight",
                                        isAmharic ? "Amharic-font text-3xl md:text-4xl" : "text-4xl md:text-5xl lg:text-6xl tracking-tighter"
                                    )}>
                                        {pickLang(isAmharic, selectedImage.titleAm, selectedImage.title)}
                                    </h2>

                                    <div className="space-y-6 mb-12 px-8 border-l-4 border-emerald-600">
                                        <div className="flex items-center gap-5">
                                            <Calendar className="h-5 w-5 text-emerald-500" />
                                            <span className="font-mono text-[13px] font-bold text-white/70 tracking-widest uppercase">{selectedImage.date}</span>
                                        </div>
                                        {selectedImage.location && (
                                            <div className="flex items-center gap-5">
                                                <MapPin className="h-5 w-5 text-emerald-500" />
                                                <span className={cn("text-[15px] font-black text-white/70 uppercase tracking-widest", isAmharic && "Amharic-font")}>
                                                    {isAmharic && selectedImage.locationAm ? selectedImage.locationAm : selectedImage.location}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <p className={cn(
                                        "text-white/70 font-medium text-lg leading-relaxed mb-16",
                                        isAmharic && "Amharic-font text-[1.1rem] leading-[1.6]"
                                    )}>
                                        {pickLang(isAmharic, selectedImage.descriptionAm, selectedImage.description)}
                                    </p>

                                    <div className="pt-10 border-t border-white/5">
                                        <div className="flex items-center gap-4 mb-6">
                                            <p className="font-mono text-xs font-black text-emerald-500 tracking-widest uppercase">Institutional Media Verification</p>
                                        </div>
                                        <div className="flex gap-2">
                                            {[1,2,3,4].map(i => (
                                                <div key={i} className="h-1 w-full rounded-full bg-white/5 overflow-hidden">
                                                    <motion.div 
                                                        initial={{ x: '-100%' }}
                                                        animate={{ x: '0%' }}
                                                        transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                                                        className="h-full bg-emerald-500" 
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Gallery;
