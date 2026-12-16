import { pickLang } from '../../lib/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
    Layers, Palette, Dna, Zap, Beaker, FlaskConical,
    Microscope, Factory, Cpu, BookOpen, Globe, TrendingUp
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AboutSubsector } from '../../services/aboutService';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// Map of icon name strings → components (admin stores string key)
const ICON_MAP: Record<string, React.ElementType> = {
    Layers, Palette, Dna, Zap, Beaker, FlaskConical,
    Microscope, Factory, Cpu, BookOpen, Globe, TrendingUp
};

const FALLBACK_SUBSECTORS: AboutSubsector[] = [
    {
        id: 'ss1', title: 'Research & Development', titleAm: 'የምርምርና ልማት ስራዎች',
        desc: 'Conducting studies to replace imported chemical and construction inputs with local products, and providing technical support for quality improvement.',
        descAm: 'ከውጭ የሚገቡ የኬሚካል እና የኮንስትራክሽን ግብዓቶችን በሀገር ውስጥ ምርቶች ለመተካት የሚያስችሉ ጥናቶችን ማድረግ እና የምርት ጥራት ለማሻሻል የቴክኒክ ድጋፍ መስጠት።',
        icon: 'Dna'
    },
    {
        id: 'ss2', title: 'Laboratory Testing & Services', titleAm: 'የላቦራቶሪ ምርመራና አገልግሎት',
        desc: 'Quality inspection and certification for cement, ceramics, paint, plastics, and chemical composition analysis of raw materials.',
        descAm: 'ለሲሚንቶ፣ ሴራሚክስ፣ ቀለም፣ ፕላስቲክ እና ሌሎች የጥራት ፍተሻ፣ እንዲሁም የጥሬ ዕቃዎች የኬሚካል ስብጥር እና አካላዊ ባህሪ ምርመራ መስጠት።',
        icon: 'Zap'
    },
    {
        id: 'ss3', title: 'Tech Transfer & Consultancy', titleAm: 'የቴክኖሎጂ ሽግግር እና የማማከር አገልግሎት',
        desc: 'Introducing new industrial technologies, providing capacity building, and supporting green industry practices.',
        descAm: 'አዳዲስ የኢንዱስትሪ ቴክኖሎጂዎችን በማስተዋወቅ ምርታማነትን ማሳደግ፣ ስልጠናዎችን መስጠት እና የአካባቢ ጥበቃን ያገናዘበ አሰራር እንዲሰፍን ድጋፍ ማድረግ።',
        icon: 'Layers'
    },
    {
        id: 'ss4', title: 'Policy Formulation Output', titleAm: 'የፖሊሲ ግብዓት ማመንጨት',
        desc: 'Evaluating the status of the chemical and construction industry to suggest policy and strategic ideas to the government.',
        descAm: 'የኬሚካል እና የኮንስትራክሽን ኢንዱስትሪው ያለበትን ደረጃ በመገምገም ለመንግስት የፖሊሲ እና የስትራቴጂ ሃሳቦችን ማቅረብ።',
        icon: 'Palette'
    }
];

interface Props {
    content?: AboutSubsector[] | null;
}

const SubsectorsSection = ({ content }: Props) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';
    const subsectors = (content && content.length > 0) ? content : FALLBACK_SUBSECTORS;

    return (
        <section className="py-32 bg-white relative overflow-hidden border-b border-gray-100">
            {/* Background elements */}
            <div className="absolute inset-0 pattern-technical-grid opacity-100 z-0 pointer-events-none" />
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#003366]/5 blur-[200px] rounded-full -translate-y-1/2 translate-x-1/2" />

            <div className="compact-container relative z-10">
                <header className="mb-24">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gray-50 border border-gray-100 mb-8"
                    >
                        <span className="h-1.5 w-1.5 bg-[#c5a059] rounded-full" />
                        <span className="font-technical text-xs text-[#003366] uppercase tracking-widest">OPERATIONAL_DOMAINS</span>
                    </motion.div>
                    
                    <h2 className={cn(
                        "text-5xl md:text-6xl font-black text-[#0a0a0a] uppercase tracking-tighter leading-[0.85] mb-6",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic ? 'ቁልፍ የኢንዱስትሪ ዘርፎች' : 'Strategic'} <span className="text-[#003366]">Subsectors</span>
                    </h2>
                    <p className={cn(
                        "text-lg text-gray-500 font-medium max-w-2xl leading-relaxed",
                        isAmharic && "Amharic-font"
                    )}>
                        {isAmharic
                            ? 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል በእነዚህ ቁልፍ ዘርፎች ላይ ያተኩራል።'
                            : 'CCIIRDC operates across specialized domains, driving innovation and global industry benchmarks through high-tech integration.'}
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {subsectors.map((sector, i) => {
                        const IconComp = ICON_MAP[sector.icon] || Layers;
                        return (
                            <motion.div
                                key={sector.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1, duration: 0.6 }}
                                className="group industrial-card p-10 overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-8 text-5xl font-black text-gray-50 group-hover:text-[#003366]/5 transition-colors duration-700 pointer-events-none uppercase italic">
                                    SEC_{(i + 1).toString().padStart(2, '0')}
                                </div>

                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="h-16 w-16 bg-gray-50 rounded-[1.5rem] flex items-center justify-center border border-gray-100 mb-10 group-hover:bg-[#003366] group-hover:text-white transition-all duration-700">
                                        <IconComp className="h-8 w-8" />
                                    </div>

                                    <div className="mb-8">
                                        <h3 className={cn(
                                            "text-2xl font-black text-[#0a0a0a] leading-tight uppercase tracking-tight group-hover:text-[#003366] transition-colors duration-500",
                                            isAmharic && "Amharic-font"
                                        )}>
                                            {pickLang(isAmharic, sector.titleAm, sector.title)}
                                        </h3>
                                    </div>

                                    <p className={cn(
                                        "text-sm text-gray-500 font-medium leading-relaxed mb-12 flex-grow",
                                        isAmharic && "Amharic-font text-base"
                                    )}>
                                        {pickLang(isAmharic, sector.descAm, sector.desc)}
                                    </p>

                                    <div className="mt-auto flex items-center justify-between pt-8 border-t border-gray-50">
                                        <div className="flex items-center gap-3">
                                            <div className="h-1.5 w-1.5 bg-[#c5a059] rounded-full" />
                                            <span className="font-technical text-[7px] text-[#003366] uppercase tracking-widest">ACTIVE_NODE</span>
                                        </div>
                                        <Zap className="h-4 w-4 text-gray-100 group-hover:text-[#c5a059] transition-colors" />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default SubsectorsSection;
