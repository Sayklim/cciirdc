import { pickLang } from '../../lib/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Compass, Eye, Award } from 'lucide-react';
import { type AboutPillar } from '../../services/aboutService';

const OperationalPillars = ({ content: pillars }: { content: AboutPillar[] }) => {
    const { i18n } = useTranslation();

    const isAmharic = i18n.language === 'am';
    const icons = [<Compass className="h-8 w-8" />, <Eye className="h-8 w-8" />, <Award className="h-8 w-8" />];

    return (
        <section className="py-20 bg-white relative overflow-hidden">
            <div className="compact-container relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    {pillars.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="group relative p-10 rounded-[2.5rem] bg-white border border-gray-100 hover:bg-blue-50/30 transition-all duration-500 overflow-hidden shadow-sm hover:shadow-xl"
                        >
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-600/5 blur-3xl group-hover:bg-blue-600/20 transition-all opacity-0 group-hover:opacity-100"></div>
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="h-12 w-12 bg-gray-50 rounded-xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                        {icons[i % icons.length]}
                                    </div>
                                    <div className="text-xs font-black text-gray-300 group-hover:text-blue-500/40 tracking-widest uppercase font-technical">{item.ref}</div>
                                </div>
                                <h2 className={`text-lg font-black mb-3 text-[#111111] group-hover:text-blue-600 tracking-tighter uppercase leading-none ${isAmharic ? 'Amharic-font leading-tight' : ''}`}>
                                    {pickLang(isAmharic, item.titleAm, item.title)}
                                </h2>
                                <p className={`text-gray-500 group-hover:text-gray-600 font-bold text-xs leading-relaxed mb-8 ${isAmharic ? 'Amharic-font text-xs' : ''}`}>
                                    {pickLang(isAmharic, item.descAm, item.desc)}
                                </p>
                                <div className="mt-auto h-0.5 w-12 bg-blue-600 group-hover:w-full transition-all duration-500"></div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default OperationalPillars;
