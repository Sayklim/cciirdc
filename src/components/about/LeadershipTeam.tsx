import { pickLang } from '../../lib/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Linkedin, Mail } from 'lucide-react';
import { type AboutLeader } from '../../services/aboutService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

import { TeamSkeleton } from '../common/Skeleton';

const LeadershipTeam = ({ content: leaders }: { content: AboutLeader[] | null }) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    if (!leaders) {
        return (
            <section className="py-32 bg-white">
                <div className="compact-container">
                    <TeamSkeleton />
                </div>
            </section>
        );
    }

    return (
        <section className="py-32 bg-white relative overflow-hidden border-b border-gray-100">
            {/* Background elements */}
            <div className="absolute inset-0 pattern-technical-grid opacity-100 z-0 pointer-events-none" />
            <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-[#003366]/5 blur-[150px] rounded-full -translate-y-1/2 -translate-x-1/2" />

            <div className="compact-container relative z-10">
                <header className="text-center mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gray-50 border border-gray-100 mb-8"
                    >
                        <span className="h-1.5 w-1.5 bg-[#c5a059] rounded-full" />
                        <span className="font-technical text-xs text-[#003366] uppercase tracking-widest">GOVERNANCE_PROTOCOL</span>
                    </motion.div>
                    
                    <h2 className={cn(
                        "text-5xl md:text-6xl font-black text-[#0a0a0a] uppercase tracking-tighter leading-none mb-6",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic ? "የአመራር ቡድን" : "Leadership"} <span className="text-[#003366]">Team</span>
                    </h2>
                    <p className={cn(
                        "text-base text-gray-500 font-medium max-w-xl mx-auto leading-relaxed",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic ? "የማዕከሉን ራዕይ የሚመሩ መሐንዲሶች እና ስትራቴጂስቶች።" : "Architects and visionaries scaling the Ethiopian textile industry toward global benchmarks."}
                    </p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {leaders.map((leader, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            whileHover="hover"
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="group industrial-card h-[500px] p-0 overflow-hidden bg-[#0a0a0a] relative isolation-isolate transform-gpu [backface-visibility:hidden] will-change-transform"
                        >
                            <motion.img
                                src={leader.image}
                                variants={{
                                    hover: { scale: 1.1, opacity: 1 }
                                }}
                                initial={{ scale: 1, opacity: 0.6 }}
                                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                className="absolute inset-0 w-full h-full object-cover transform-gpu [backface-visibility:hidden]"
                                alt={leader.name}
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/20 to-transparent" />

                            <motion.div 
                                variants={{
                                    hover: { y: -96 }
                                }}
                                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                                className="absolute inset-x-0 bottom-0 p-8"
                            >
                                <div className="mb-4">
                                    <span className="font-technical text-[7px] text-[#c5a059] uppercase tracking-[0.4em] mb-2 block">
                                        EXECUTIVE_{ (i+1).toString().padStart(2, '0') }
                                    </span>
                                    <h3 className={cn(
                                        "text-2xl font-black text-white leading-tight uppercase tracking-tight",
                                        isAmharic && "Amharic-font"
                                    )}>
                                        {pickLang(isAmharic, leader.nameAm, leader.name)}
                                    </h3>
                                    <p className={cn(
                                        "text-xs font-black text-white/50 uppercase tracking-widest mt-2",
                                        isAmharic && "Amharic-font"
                                    )}>
                                        {pickLang(isAmharic, leader.roleAm, leader.role)}
                                    </p>
                                </div>
                            </motion.div>

                            <motion.div 
                                variants={{
                                    hover: { y: 0 }
                                }}
                                initial={{ y: "100%" }}
                                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                                className="absolute inset-x-0 bottom-0 h-40 p-8 bg-white border-t border-gray-50 flex flex-col justify-between"
                            >
                                <p className={cn(
                                    "text-xs text-gray-500 font-medium italic",
                                    isAmharic && "Amharic-font"
                                )}>
                                    "{pickLang(isAmharic, leader.bioAm, leader.bio)}"
                                </p>
                                <div className="flex items-center justify-between">
                                    <div className="flex space-x-6">
                                        <Linkedin className="h-4 w-4 text-[#003366] cursor-pointer hover:text-[#c5a059] transition-colors" />
                                        <Mail className="h-4 w-4 text-[#003366] cursor-pointer hover:text-[#c5a059] transition-colors" />
                                    </div>
                                    <div className="h-1.5 w-1.5 bg-[#c5a059] rounded-full" />
                                </div>
                            </motion.div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default LeadershipTeam;
