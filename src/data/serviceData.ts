export interface ServiceItem {
    id: string;
    title: string;
    titleAm?: string;
    description: string;
    descriptionAm?: string;
    tag: string;
    details: string;
    detailsAm?: string;
    category: string;
    imageUrl?: string;
    status?: import('../services/types').ContentStatus;
}

export const initialServices: ServiceItem[] = [
    {
        id: '1',
        title: "Chemical Synthesis R&D",
        titleAm: "የኬሚካል ውህደት ምርምርና ልማት",
        description: "Executing high-precision industrial chemical research to develop local reagents and catalysts.",
        descriptionAm: "የአገር ውስጥ ሪአጀንቶችን እና ካታሊስቶችን ለማልማት ከፍተኛ ትክክለኛነት ያለው የኢንዱስትሪ ኬሚካል ምርምር ማካሄድ።",
        tag: "R&D",
        details: "Specializing in organic synthesis, polymer chemistry, and industrial reagent optimization.",
        detailsAm: "በኦርጋኒክ ውህደት፣ በፖሊመር ኬሚስትሪ እና በኢንዱስትሪ ሪአጀንት ማሻሻያ ላይ የተሰማራ።",
        category: "CHEMICAL-RESEARCH",
        imageUrl: "/images/lab.webp"
    },
    {
        id: '2',
        title: "Construction Material Testing",
        titleAm: "የኮንስትራክሽን ማቴሪያል ምርመራ",
        description: "Comprehensive laboratory testing for cement, ceramics, and sustainable building materials.",
        descriptionAm: "ለሲሚንቶ፣ ለሴራሚክስ እና ለዘላቂ የግንባታ ቁሳቁሶች አጠቃላይ የላቦራቶሪ ምርመራ።",
        tag: "Technical",
        details: "Providing ISO-certified analysis for structural integrity, toxicity, and material durability.",
        detailsAm: "ለጥንካሬ፣ ለደህንነት እና ለማቴሪያል ጥራት በISO እውቅና የተሰጠው ትንታኔ መስጠት።",
        category: "CONSTRUCTION-QUALITY",
        imageUrl: "/images/lab.webp"
    },
    {
        id: '3',
        title: "Industrial Reagent Consultancy",
        titleAm: "የኢንዱስትሪ ሪአጀንት አማካሪ",
        description: "Strategic advice on chemical procurement and localized manufacturing for industrial growth.",
        descriptionAm: "ለኢንዱስትሪ ዕድገት ስለ ኬሚካል ግዥ እና አገር ውስጥ ምርት ስልታዊ ምክር መስጠት።",
        tag: "Capacity",
        details: "Optimizing supply chains for chemical inputs and supporting green industry transitions.",
        detailsAm: "ለኬሚካል ግብዓቶች የአቅርቦት ሰንሰለቶችን ማሻሻል እና የአረንጓዴ ኢንዱስትሪ ሽግግርን መደገፍ።",
        category: "SECTOR-ADVISORY",
        imageUrl: "/images/factory.webp"
    },
    {
        id: '4',
        title: "Standardization & Policy Output",
        titleAm: "ደረጃ ማውጣት እና ፖሊሲ",
        description: "Developing national standards for chemical safety and construction material performance.",
        descriptionAm: "ለኬሚካል ደህንነት እና ለኮንስትራክሽን ማቴሪያል አፈፃፀም አገራዊ ደረጃዎችን ማልማት።",
        tag: "Support",
        details: "Creating frameworks for industrial excellence and protecting institutional material assets.",
        detailsAm: "ለኢንዱስትሪ ልህቀት ማዕቀፎችን መፍጠር እና የተቋማዊ ማቴሪያል ሀብቶችን መጠበቅ።",
        category: "POLICY-FRAMEWORK",
        imageUrl: "/images/lab.webp"
    }
];
