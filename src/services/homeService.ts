import { API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

export interface HeroSlide {
    id: string;
    title: string;
    titleAm: string;
    subtitle: string;
    subtitleAm: string;
    image: string;
    accent: string;
}

export interface HomePartner {
    id: string;
    name: string;
    nameAm: string;
    logoType: 'Cpu' | 'Building' | 'GraduationCap' | 'Settings' | 'Globe' | 'Rocket';
    logoImage?: string;
}

export interface RDWork {
    id: string;
    title: string;
    titleAm: string;
    tag: string;
    tagAm: string;
    description: string;
    descriptionAm: string;
}

export interface HomeContent {
    heroSlides: HeroSlide[];
    strategy: {
        missionDirective: string;
        missionDirectiveAm: string;
        title: string;
        titleAm: string;
        desc: string;
        descAm: string;
        phaseProgress: number;
        imageUrl: string;
        phaseLabel: string;
        phaseLabelAm: string;
        aiTitle: string;
        aiTitleAm: string;
        aiDesc: string;
        aiDescAm: string;
        aiModuleLabel: string;
        aiModuleLabelAm: string;
        dataTitle: string;
        dataTitleAm: string;
        dataDesc: string;
        dataDescAm: string;
        dataFabricLabel: string;
        dataFabricLabelAm: string;
        aiIconType?: string;
        dataIconType?: string;
        exploreRoadmapText: string;
        exploreRoadmapTextAm: string;
    };
    heroPillars: {
        id: string;
        en: string;
        am: string;
        iconType: string;
    }[];
    partners: HomePartner[];
    alliancesTitle: string;
    alliancesTitleAm: string;
    alliancesSubtitle: string;
    alliancesSubtitleAm: string;
    rdWorks: RDWork[];
    rdTitle: string;
    rdTitleAm: string;
    rdDesc: string;
    rdDescAm: string;
    viewProjectText: string;
    viewProjectTextAm: string;
    headlines: {
        id: string;
        text: string;
        textAm: string;
    }[];
    feedback: {
        title: string;
        titleAm: string;
        rateUs: string;
        rateUsAm: string;
        fullNameLabel: string;
        fullNameLabelAm: string;
        emailLabel: string;
        emailLabelAm: string;
        messageLabel: string;
        messageLabelAm: string;
        submitButtonText: string;
        submitButtonTextAm: string;
    };
    ethiopiaTamrit: {
        title: string;
        titleAm: string;
        subtitle: string;
        subtitleAm: string;
        description: string;
        descriptionAm: string;
        buttonText: string;
        buttonTextAm: string;
        imageUrl: string;
    };
    labels?: {
        updatesTitle: string;
        updatesTitleAm: string;
        rdBadge: string;
        rdBadgeAm: string;
    };
}

/**
 * Service to handle home mission and dynamic landing page content via MySQL.
 */
export const homeService = {
    getHomeContent: async (): Promise<HomeContent> => {
        const fallback: HomeContent = {
            heroSlides: [
                {
                    id: 'h1',
                    title: "Advanced Chemical & Construction Research",
                    titleAm: "የላቀ የኬሚካል እና ኮንስትራክሽን ምርምር",
                    subtitle: "Empowering Ethiopia's industrial sector through material science and laboratory excellence.",
                    subtitleAm: "በማቴሪያል ሳይንስ እና በላቦራቶሪ ልቀት የኢትዮጵያን የኢንዱስትሪ ዘርፍ ማብቃት።",
                    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1600",
                    accent: "#059669"
                },
                {
                    id: 'h2',
                    title: "Sustainable Industrial Inputs",
                    titleAm: "ዘላቂ የኢንዱስትሪ ግብዓቶች",
                    subtitle: "Developing local alternatives for chemical and construction materials to ensure self-sufficiency.",
                    subtitleAm: "የራስን አቅም ለማረጋገጥ ለኬሚካል እና ለኮንስትራክሽን ማቴሪያሎች የአገር ውስጥ አማራጮችን ማልማት።",
                    image: "https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=1600",
                    accent: "#D97706"
                }
            ],
            heroPillars: [
                { id: 'p1', en: 'Chemical Research',       am: 'የኬሚካል ምርምር',       iconType: 'FlaskConical' },
                { id: 'p2', en: 'Construction Inputs',     am: 'የኮንስትራክሽን ግብዓቶች',   iconType: 'Microscope'   },
                { id: 'p3', en: 'Material Science',        am: 'የማቴሪያል ሳይንስ',        iconType: 'BookOpen'     },
                { id: 'p4', en: 'Quality Standards',       am: 'የጥራት ደረጃዎች',       iconType: 'TrendingUp'   },
            ],
            strategy: {
                missionDirective: "Institutional Mandate",
                missionDirectiveAm: "ተቋማዊ ተልዕኮ",
                title: "Sector-Specific Modernization",
                titleAm: "የዘርፍ-ተኮር ማዘመኛ",
                desc: "CCIIRDC is dedicated to modernizing the chemical and construction input industries through cutting-edge R&D and policy advisory.",
                descAm: "ማዕከሉ በዘመናዊ ምርምር እና ልማት እንዲሁም በፖሊሲ ምክረ ሃሳብ የኬሚካል እና የኮንስትራክሽን ግብዓት ኢንዱስትሪዎችን ለማዘመን ቁርጠኛ ነው።",
                phaseProgress: 85,
                imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=1200",
                phaseLabel: "Implementation Phase", phaseLabelAm: "የትግበራ ደረጃ",
                aiTitle: "Chemical Synthesis", aiTitleAm: "የኬሚካል ውህደት", 
                aiDesc: "Optimizing industrial processes for local production.", 
                aiDescAm: "ለአገር ውስጥ ምርት የኢንዱስትሪ ሂደቶችን ማሳለጥ።",
                aiModuleLabel: "Chemistry", aiModuleLabelAm: "ኬሚስትሪ",
                dataTitle: "Material Precision", dataTitleAm: "የማቴሪያል ጥራት", 
                dataDesc: "Ensuring construction inputs meet international safety standards.", 
                dataDescAm: "የኮንስትራክሽን ግብዓቶች ዓለም አቀፍ የደህንነት ደረጃዎችን ማሟላታቸውን ማረጋገጥ።",
                dataFabricLabel: "Testing", dataFabricLabelAm: "ምርመራ",
                aiIconType: "FlaskConical", dataIconType: "Cpu",
                exploreRoadmapText: "View Strategic Plan", exploreRoadmapTextAm: "ስልታዊ ዕቅዱን ይመልከቱ"
            },
            partners: [],
            alliancesTitle: "Strategic Industrial Alliances",
            alliancesTitleAm: "ስልታዊ የኢንዱስትሪ ትስስር",
            alliancesSubtitle: "Collaborating with global leaders in chemical engineering and construction material science.",
            alliancesSubtitleAm: "በኬሚካል ኢንጂነሪንግ እና በኮንስትራክሽን ማቴሪያል ሳይንስ ከዓለም አቀፍ መሪዎች ጋር በመተባበር።",
            rdWorks: [
                {
                    id: 'rd1',
                    title: "Cement & Ceramic Technology",
                    titleAm: "የሲሚንቶ እና ሴራሚክ ቴክኖሎጂ",
                    tag: "Construction", tagAm: "ኮንስትራክሽን",
                    description: "Researching high-performance, low-carbon building materials for sustainable urban growth.",
                    descriptionAm: "ለዘላቂ የከተማ ዕድገት ከፍተኛ አፈፃፀም ያላቸውን እና ዝቅተኛ ካርበን ያላቸው የግንባታ ቁሳቁሶችን ምርምር ማድረግ።"
                },
                {
                    id: 'rd2',
                    title: "Organic & Inorganic Chemicals",
                    titleAm: "ኦርጋኒክ እና ኢ-ኦርጋኒክ ኬሚካሎች",
                    tag: "Chemical", tagAm: "ኬሚካል",
                    description: "Developing industrial-grade chemical inputs for pharmaceutical and textile manufacturing.",
                    descriptionAm: "ለመድኃኒት እና ለጨርቃ ጨርቅ ማምረቻ የሚሆኑ የኢንዱስትሪ ደረጃ ኬሚካል ግብዓቶችን ማልማት።"
                }
            ],
            rdTitle: "Sectoral R&D Focus",
            rdTitleAm: "የዘርፉ ምርምር እና ልማት ትኩረት",
            rdDesc: "Pioneering breakthroughs in industrial input technology.",
            rdDescAm: "በኢንዱስትሪ ግብዓት ቴክኖሎጂ ፈር ቀዳጅ ስኬቶችን ማስመዝገብ።",
            viewProjectText: "Explore Project", viewProjectTextAm: "ፕሮጀክቱን ያስሱ",
            headlines: [],
            feedback: {
                title: "Stakeholder Engagement",
                titleAm: "የባለድርሻ አካላት ተሳትፎ",
                rateUs: "Evaluate Our Impact",
                rateUsAm: "ተፅዕኖአችንን ይገምግሙ",
                fullNameLabel: "Full Name", fullNameLabelAm: "ሙሉ ስም",
                emailLabel: "Email", emailLabelAm: "ኢሜል",
                messageLabel: "Insights/Feedback", messageLabelAm: "አስተያየት/ግምገማ",
                submitButtonText: "Submit Insights", submitButtonTextAm: "አስተያየት ላክ"
            },
            ethiopiaTamrit: {
                title: "Industrial Self-Sufficiency",
                titleAm: "የኢንዱስትሪ ራስን መቻል",
                subtitle: "Ethiopia Tamrit Initiative",
                subtitleAm: "ኢትዮጵያ ታምርት ንቅናቄ",
                description: "Accelerating the substitute of imported chemical and construction inputs with superior local innovations under the Ethiopia Tamrit umbrella.",
                descriptionAm: "በኢትዮጵያ ታምርት ጥላ ስር ከውጭ የሚገቡ የኬሚካል እና የኮንስትራክሽን ግብዓቶችን በላቀ የአገር ውስጥ ፈጠራዎች መተካትን ማፋጠን።",
                buttonText: "Discover the Roadmap",
                buttonTextAm: "ካርታውን ይመልከቱ",
                imageUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=1200"
            },
            labels: {
                updatesTitle: "Technical Intelligence",
                updatesTitleAm: "ቴክኒካዊ መረጃዎች",
                rdBadge: "Industrial R&D",
                rdBadgeAm: "የኢንዱስትሪ ምርምር እና ልማት"
            }
        };

        try {
            const response = await fetch(`${API_BASE_URL}/content/home_content`);
            if (response.ok) {
                const data = await response.json();
                // Merge data with fallback to ensure new properties exist
                return {
                    ...fallback,
                    ...data,
                    strategy: { ...fallback.strategy, ...data.strategy },
                    feedback: { ...fallback.feedback, ...data.feedback },
                    ethiopiaTamrit: { ...fallback.ethiopiaTamrit, ...data.ethiopiaTamrit },
                    labels: { ...fallback.labels, ...(data.labels || {}) }
                };
            }
            return fallback;
        } catch (error) {
            console.error("Failed to fetch home content", error);
            return fallback;
        }
    },

    updateHomeContent: async (content: HomeContent): Promise<void> => {
        await fetch(`${API_BASE_URL}/content/home_content`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(content)
        });
    }
};

