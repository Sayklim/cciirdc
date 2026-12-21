import { pickLang } from '../lib/utils';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Calendar, MapPin, ZoomIn } from 'lucide-react';
import { galleryService, type GalleryContent, type GalleryItem } from '../services/galleryService';
import { Skeleton, LoadingRegion } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import Dialog from '../components/ui/Dialog';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Gallery = () => {
    const { t, i18n } = useTranslation();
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
                                <span className={cn('font-mono text-xs', isAmharic && 'Amharic-font text-xs')}>
                                    {isAmharic ? 'የጋለሪ መረጃዎች' : 'Institutional Media Archive'}
                                </span>
                            </div>

                            <h1 className={cn(
                                "font-bold text-slate-900 leading-tight mb-10",
                                isAmharic ? "Amharic-font text-4xl md:text-6xl lg:text-7xl leading-[1.2]" : "text-5xl md:text-7xl lg:text-8xl tracking-tight"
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
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    aria-pressed={activeFilter === cat.id}
                                    onClick={() => setActiveFilter(cat.id)}
                                    className={cn(
                                        "min-h-11 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                                        activeFilter === cat.id
                                            ? "bg-emerald-700 text-white shadow-lg"
                                            : "bg-white text-slate-500 border border-slate-100 hover:text-emerald-700 hover:border-emerald-200",
                                        isAmharic && "Amharic-font"
                                    )}
                                >
                                    {pickLang(isAmharic, cat.labelAm, cat.label)}
                                </button>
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
                                        className={cn("group", spanClass)}
                                    >
                                        <div className="sci-card p-0 h-full overflow-hidden border-emerald-50 bg-slate-900 transition-all duration-700 shadow-lg hover:shadow-2xl">
                                            <div className="relative h-full overflow-hidden">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedImage(item)}
                                                    aria-haspopup="dialog"
                                                    aria-label={pickLang(isAmharic, item.titleAm, item.title)}
                                                    className="absolute inset-0 z-20 rounded-[inherit]"
                                                />
                                                <img loading="lazy" decoding="async"
                                                    src={item.imageUrl}
                                                    alt=""
                                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110 opacity-70 group-hover:opacity-100"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent opacity-90" />
                                                
                                                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <span className={cn(
                                                            "px-3 py-1 bg-amber-500 text-amber-950 font-mono text-xs font-bold rounded-lg",
                                                            isAmharic && "Amharic-font"
                                                        )}>
                                                            {categories.find(c => c.id === item.category)?.[isAmharic ? 'labelAm' : 'label']}
                                                        </span>
                                                        <span className="font-mono text-xs text-white/50 font-bold">{item.date}</span>
                                                    </div>
                                                    <h2 className={cn(
                                                        "text-xl lg:text-2xl font-bold text-white mb-2 leading-tight group-hover:text-amber-400 transition-colors",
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
                                <LoadingRegion label={t('ui.loading')} className="contents">
                                    {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="aspect-[4/3] rounded-3xl" />)}
                                </LoadingRegion>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {isReady && filteredItems.length === 0 && (
                        <EmptyState
                            icon={<Camera className="h-7 w-7" />}
                            title={isAmharic ? 'ምንም ምስል አልተገኘም' : 'No images found'}
                            description={isAmharic ? 'የፍለጋ ውጤት የለም' : 'No images match the selected filter.'}
                        />
                    )}
                </div>
            </section>

            {/* ── Viewer (shared accessible dialog: Escape closes, focus stays inside, focus returns to the tile) ── */}
            <Dialog
                open={!!selectedImage}
                title={selectedImage ? pickLang(isAmharic, selectedImage.titleAm, selectedImage.title) : ''}
                onClose={() => setSelectedImage(null)}
                closeLabel={t('a11y.close')}
                size="xl"
            >
                {selectedImage && (
                    <div className="space-y-4">
                        <img
                            src={selectedImage.imageUrl}
                            alt={pickLang(isAmharic, selectedImage.titleAm, selectedImage.title)}
                            className="max-h-[60vh] w-full rounded-xl bg-slate-100 object-contain"
                        />
                        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-700">
                            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4 text-emerald-700" aria-hidden="true" />{selectedImage.date}</span>
                            {selectedImage.location && (
                                <span className={cn('inline-flex items-center gap-1.5', isAmharic && 'Amharic-font')}>
                                    <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                                    {isAmharic && selectedImage.locationAm ? selectedImage.locationAm : selectedImage.location}
                                </span>
                            )}
                            <span className={cn('font-semibold text-emerald-800', isAmharic && 'Amharic-font')}>
                                {categories.find(c => c.id === selectedImage.category)?.[isAmharic ? 'labelAm' : 'label']}
                            </span>
                        </p>
                        <p className={cn('max-w-prose text-base leading-relaxed text-slate-700', isAmharic && 'Amharic-font leading-[1.7]')}>
                            {pickLang(isAmharic, selectedImage.descriptionAm, selectedImage.description)}
                        </p>
                    </div>
                )}
            </Dialog>
        </div>
    );
};

export default Gallery;
