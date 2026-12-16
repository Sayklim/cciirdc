import { pickLang } from '../../lib/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Compass, Eye, Award } from 'lucide-react';
import { type AboutPillar } from '../../services/aboutService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const MissionVisionValues = ({ content: items }: { content: AboutPillar[] }) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    const defaultItems = [
        {
            title: 'Modernizing Industry',
            titleAm: 'የኢንዱስትሪ ማዘመን',
            desc: "To empower Ethiopia's chemical and construction inputs sector through technical excellence, innovative research, and sustainable development to achieve global competitiveness.",
            descAm: 'በቴክኒክ ብቃት፣ በፈጠራ ምርምር እና በዘላቂ ልማት የኢትዮጵያን የኬሚካል እና ኮንስትራክሽን ግብዓቶች ዘርፍ በማጠናከር ዓለም አቀፍ ተወዳዳሪነትን ማረጋገጥ።',
            ref: 'MISSION',
            icon: <Compass className="h-8 w-8" />,
            label: 'Mission',
            labelAm: 'ተልዕኮ'
        },
        {
            title: 'Africa’s Industry Hub',
            titleAm: 'አፍሪካ የኢንዱስትሪ ማዕከል',
            desc: "To become East Africa's leading center of excellence for chemical and construction inputs research and the primary driver of manufacturing innovation by 2035.",
            descAm: 'እ.ኤ.አ. በ2035 በምስራቅ አፍሪካ ቀዳሚ የኬሚካል እና ኮንስትራክሽን ግብዓቶች ምርምር ማዕከል እና ለማምረት ፈጠራ ዋና መሪ መሆን።',
            ref: 'VISION',
            icon: <Eye className="h-8 w-8" />,
            label: 'Vision',
            labelAm: 'ራዕይ'
        },
        {
            title: 'Strategic Values',
            titleAm: 'ስልታዊ እሴቶች',
            desc: 'Technical Integrity, Sustainable Innovation, Quality Precision, and Collaborative Growth in the industrial ecosystem.',
            descAm: 'ቴክኒካዊ ታማኝነት፣ ዘላቂ ፈጠራ፣ ጥራት ያለው ትክክለኛነት፣ እና በኢንዱስትሪ ስርዓቱ ውስጥ አብሮ ማደግ።',
            ref: 'VALUES',
            icon: <Award className="h-8 w-8" />,
            label: 'Values',
            labelAm: 'እሴቶች'
        }
    ];

    const displayItems = items && items.length >= 3 ? items.slice(0, 3).map((item, i) => ({
        ...item,
        icon: defaultItems[i].icon,
        label: defaultItems[i].label,
        labelAm: defaultItems[i].labelAm
    })) : defaultItems;

    return (
        <section className="py-32 bg-white relative overflow-hidden border-b border-gray-100">
            <div className="absolute inset-0 pattern-technical-grid opacity-100 z-0 pointer-events-none" />
            
            <div className="compact-container relative z-10">
                <header className="mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-gray-50 border border-gray-100 mb-8"
                    >
                        <span className="h-2 w-2 bg-[#c5a059] rounded-full" />
                        <span className="font-technical text-xs text-[#003366] uppercase tracking-[0.2em]">{isAmharic ? 'ስትራቴጂካዊ መመሪያዎች' : 'Strategic Directives'}</span>
                    </motion.div>
                    
                    <h2 className={cn(
                        "text-4xl md:text-5xl font-black text-[#0a0a0a] uppercase tracking-tighter leading-[0.85] mb-4",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic ? 'የአሰራር ማዕቀፍ' : 'Operational'} <span className="text-[#003366]">Framework</span>
                    </h2>
                    <p className={cn(
                        "font-technical text-xs text-gray-400 uppercase tracking-widest font-black",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic ? 'ተልዕኮ፣ ራዕይ እና እሴቶች' : 'Mission, Vision & Values Spectrum'}
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    {displayItems.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1, duration: 0.6 }}
                            className="group relative flex flex-col"
                        >
                            <div className="industrial-card p-12 h-full flex flex-col">
                                <div className="absolute top-0 right-0 p-8 text-5xl font-black text-gray-50/50 group-hover:text-[#003366]/5 transition-colors pointer-events-none italic">
                                    {(i + 1).toString().padStart(2, '0')}
                                </div>

                                <div className="mb-10 text-[#003366] group-hover:text-[#c5a059] transition-colors duration-500">
                                    {item.icon}
                                </div>

                                <div className="mb-6">
                                    <span className="font-technical text-xs text-[#c5a059] uppercase tracking-[0.3em] mb-4 block font-black">
                                        {pickLang(isAmharic, item.labelAm, item.label)}
                                    </span>
                                    <h3 className={cn(
                                        "text-2xl font-black text-[#0a0a0a] leading-tight uppercase tracking-tight group-hover:text-[#003366] transition-colors duration-500",
                                        isAmharic && "Amharic-font"
                                    )}>
                                        {pickLang(isAmharic, item.titleAm, item.title)}
                                    </h3>
                                </div>

                                <p className={cn(
                                    "text-sm text-gray-500 font-medium leading-relaxed mb-12 flex-grow",
                                    isAmharic && "Amharic-font text-base"
                                )}>
                                    {pickLang(isAmharic, item.descAm, item.desc)}
                                </p>

                                <div className="pt-8 border-t border-gray-50">
                                    <div className="flex items-center justify-between">
                                        <span className="font-technical text-xs text-gray-300 uppercase tracking-widest font-black">
                                            {isAmharic ? 'የመመሪያ ቁጥር' : 'Directive ID'}_{item.ref || (i+1)}
                                        </span>
                                        <div className="h-2 w-2 bg-[#c5a059] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default MissionVisionValues;
