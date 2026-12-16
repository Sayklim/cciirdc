import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { type AboutContent } from '../../services/aboutService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

import { PageHeaderSkeleton } from '../common/Skeleton';

const AboutHeader = ({ content }: { content: AboutContent['header'] | null }) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    if (!content) return <PageHeaderSkeleton />;

    return (
        <section className="relative pt-48 pb-32 overflow-hidden bg-white border-b border-gray-100">
            {/* Background elements */}
            <div className="absolute inset-0 pattern-technical-grid opacity-100 z-0 pointer-events-none" />
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#003366]/5 blur-[200px] rounded-full -translate-y-1/2 translate-x-1/2" />

            <div className="compact-container relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-gray-50 border border-gray-100 mb-8"
                        >
                            <span className="h-2 w-2 bg-[#c5a059] rounded-full" />
                            <span className="font-technical text-[10px] text-[#003366] uppercase tracking-[0.2em]">{isAmharic ? 'ስለ እኛ' : 'Institutional Overview'}</span>
                        </motion.div>

                        <h1 className={cn(
                            "text-5xl md:text-7xl font-black text-[#0a0a0a] uppercase tracking-tighter leading-[0.85] mb-12",
                            isAmharic && "Amharic-font"
                        )}>
                            {isAmharic ? content.titleAm : content.title}
                        </h1>

                        <div className="space-y-8 border-l-8 border-[#003366] pl-12">
                            <p className={cn(
                                "text-2xl text-[#0a0a0a] font-bold leading-tight",
                                isAmharic && "Amharic-font text-3xl"
                            )}>
                                {isAmharic ? content.p1Am : content.p1}
                            </p>
                            <p className={cn(
                                "text-base text-gray-500 font-medium leading-relaxed max-w-xl",
                                isAmharic && "Amharic-font"
                            )}>
                                {isAmharic ? content.p2Am : content.p2}
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1 }}
                        className="relative"
                    >
                        <div className="industrial-card rounded-[4rem] overflow-hidden group border-white">
                            <img 
                                src={content.imageUrl || "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200"} 
                                className="w-full h-[500px] object-cover transition-all duration-1000 group-hover:scale-105 transform-gpu [backface-visibility:hidden] will-change-transform" 
                                alt="Institutional Precision" 
                            />
                            <div className="absolute inset-x-0 bottom-0 p-12 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent">
                                <div className="text-5xl font-black text-white italic tracking-tighter mb-2">{content.stats.value}</div>
                                <div className={cn(
                                    "font-technical text-[11px] text-[#c5a059] uppercase tracking-widest font-black",
                                    isAmharic && "Amharic-font"
                                )}>
                                    {isAmharic ? content.stats.labelAm : content.stats.label}
                                </div>
                            </div>
                        </div>
                        
                        <div className="absolute -top-10 -right-10 h-32 w-32 bg-[#c5a059] rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity" />
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default AboutHeader;
