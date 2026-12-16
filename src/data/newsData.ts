export interface NewsItem {
    id: string;
    title: string;
    titleAm?: string;
    date: string;
    category: string;
    excerpt: string;
    excerptAm?: string;
    content: string;
    contentAm?: string;
    image: string;
    author?: string;
    authorAm?: string;
}

export const newsItems: NewsItem[] = [
    {
        id: "CCIIRDC-CEMENT-2026",
        title: "CCIIRDC Develops High-Performance Low-Carbon Cement Alternative",
        titleAm: "ማዕከሉ ከፍተኛ ጥንካሬ ያለው እና ዝቅተኛ ካርበን የሚለቅ የሲሚንቶ አማራጭ አበለፀገ",
        date: "March 15, 2026",
        category: "R&D",
        excerpt: "A sustainable breakthrough in construction materials using local volcanic ash components.",
        excerptAm: "የአገር ውስጥ የእሳተ ገሞራ አመድ ግብዓቶችን በመጠቀም በኮንስትራክሽን ማቴሪያል ዘርፍ የተገኘ ዘላቂ ስኬት።",
        content: `CCIIRDC researchers have successfully piloted a new cement blend that reduces CO2 emissions by 30% while maintaining superior structural integrity. By utilizing Ethiopia's vast volcanic ash deposits, the center aims to provide a cost-effective and eco-friendly alternative for the construction industry, significantly reducing the environmental footprint of national infrastructure projects.`,
        contentAm: `የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል (CCIIRDC) ተመራማሪዎች የካርበን ልቀትን በ30 በመቶ የሚቀንስ እና የጥንካሬ ደረጃው የላቀ የሆነ አዲስ የሲሚንቶ ውህደት በሙከራ ደረጃ አበልፅገዋል። የአገር ውስጥ የእሳተ ገሞራ አመድን በመጠቀም ማዕከሉ ለኮንስትራክሽን ኢንዱስትሪው አነስተኛ ዋጋ ያለው እና ለአካባቢ ተስማሚ የሆነ አማራጭ ለማቅረብ አቅዷል።`,
        image: "https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=1200"
    },
    {
        id: "CCIIRDC-ADHESIVES-2026",
        title: "Scaling Up Local Production of Industrial-Grade Adhesives",
        titleAm: "የኢንዱስትሪ ደረጃ ማጣበቂያዎችን በአገር ውስጥ የማምረት ስራ ተጀመረ",
        date: "March 08, 2026",
        category: "Innovation",
        excerpt: "Reducing import dependency for essential chemical inputs in the wood and furniture sector.",
        excerptAm: "በእንጨት እና የቤት ዕቃዎች ዘርፍ ለሚያስፈልጉ መሰረታዊ የኬሚካል ግብዓቶች የውጭ ጥገኝነትን መቀነስ።",
        content: `In collaboration with local entrepreneurs, CCIIRDC has localized the synthesis of high-bonding industrial adhesives. Previously 100% imported, these chemical inputs are critical for the furniture and construction sectors. The local synthesis uses bio-based catalysts, making the production process more sustainable and significantly cheaper for domestic manufacturers.`,
        contentAm: `ከአገር ውስጥ ሥራ ፈጣሪዎች ጋር በመተባበር፣ CCIIRDC ከፍተኛ ጥራት ያላቸውን የኢንዱስትሪ ማጣበቂያዎች ውህደት በአገር ውስጥ እንዲመረቱ አድርጓል። ቀደም ሲል ሙሉ በሙሉ ከውጭ ይገቡ የነበሩት እነዚህ የኬሚካል ግብዓቶች ለቤት ዕቃዎች እና ለኮንስትራክሽን ዘርፎች ወሳኝ ናቸው። የአገር ውስጥ ውህደቱ ባዮ-ተኮር ግብዓቶችን የሚጠቀም በመሆኑ የምርት ሂደቱ ዘላቂ እና አነስተኛ ወጪ የሚጠይቅ ነው።`,
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200"
    },
    {
        id: "CCIIRDC-STANDARDS-2026",
        title: "New Quality Standards for Chemical Inputs Implemented",
        titleAm: "ለኬሚካል ግብዓቶች አዲስ የጥራት ደረጃዎች ተግባራዊ ተደረጉ",
        date: "Feb 28, 2026",
        category: "Quality",
        excerpt: "Ensuring safety and performance across construction and industrial chemical sectors.",
        excerptAm: "በኮንስትራክሽን እና በኢንዱስትሪ ኬሚካል ዘርፎች የደህንነት እና የአፈፃፀም ጥራትን ማረጋገጥ።",
        content: `CCIIRDC's regulatory wing has released an updated framework for the quality assurance of construction chemicals and industrial reagents. This new standard ensures that all materials used in public infrastructure projects meet strict durability and toxicity requirements, protecting both the consumer and the environment while boosting the global competitiveness of Ethiopian industrial products.`,
        contentAm: `የCCIIRDC የቁጥጥር ክፍል ለኮንስትራክሽን ኬሚካሎች እና ለኢንዱስትሪ ሪአጀንቶች የጥራት ማረጋገጫ አዲስ ማዕቀፍ አውጥቷል። ይህ አዲስ ደረጃ በመንግስት የመሠረተ ልማት ፕሮጀክቶች ላይ የሚውሉ ማቴሪያሎች ጥብቅ የጥንካሬ እና የደህንነት መስፈርቶችን ማሟላታቸውን የሚያረጋግጥ ሲሆን፣ የአገር ውስጥ ምርቶች ዓለም አቀፍ ተወዳዳሪነትን ያሳድጋል።`,
        image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=1200"
    }
];
