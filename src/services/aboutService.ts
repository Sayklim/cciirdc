import { API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

export interface AboutLeader {
    id: string;
    name: string;
    nameAm: string;
    role: string;
    roleAm: string;
    bio: string;
    bioAm: string;
    image: string;
}

export interface AboutSubsector {
    id: string;
    title: string;
    titleAm: string;
    desc: string;
    descAm: string;
    icon: string;
}

export interface AboutPillar {
    id: string;
    title: string;
    titleAm: string;
    desc: string;
    descAm: string;
    ref: string;
}

export interface AboutSectionMeta {
    // ── Hero ─────────────────────────────────
    heroBadge: string;
    heroBadgeAm: string;

    // ── Strategic Framework (Merged Pillars & Outlook) ─────
    frameworkBadge: string;
    frameworkBadgeAm: string;
    frameworkTitle: string;
    frameworkTitleAm: string;
    frameworkHighlight: string;
    frameworkHighlightAm: string;



    // ── Operations & Governance (Merged Subsectors & Leadership) ─
    opsBadge: string;
    opsBadgeAm: string;
    opsTitle: string;
    opsTitleAm: string;
    opsHighlight: string;
    opsHighlightAm: string;
    opsSubtitle: string;
    opsSubtitleAm: string;
}

export interface AboutContent {
    header: {
        title: string;
        titleAm: string;
        p1: string;
        p1Am: string;
        p2: string;
        p2Am: string;
        imageUrl?: string;
        stats: {
            value: string;
            label: string;
            labelAm: string;
        };
    };
    operationalPillars: AboutPillar[];
    strategicPillar: {
        title: string;
        titleAm: string;
        desc: string;
        descAm: string;
        points: string[];
        pointsAm: string[];
        imageUrl?: string;
    };
    leaders: AboutLeader[];
    subsectors: AboutSubsector[];
    sectionMeta: AboutSectionMeta;
}

const DEFAULT_META: AboutSectionMeta = {
    heroBadge: 'Institutional Overview',
    heroBadgeAm: 'ስለ እኛ',

    frameworkBadge: 'Strategic Framework',
    frameworkBadgeAm: 'ስትራቴጂካዊ መዋቅር',
    frameworkTitle: 'Mission, Vision',
    frameworkTitleAm: 'ተልዕኮ፣ ራዕይ',
    frameworkHighlight: '& Outlook',
    frameworkHighlightAm: 'እና እይታ',

    opsBadge: 'Institutional Operations',
    opsBadgeAm: 'ተቋማዊ ክንውኖች',
    opsTitle: 'Operations &',
    opsTitleAm: 'ክንውኖች እና',
    opsHighlight: 'Governance',
    opsHighlightAm: 'አመራር',
    opsSubtitle: 'CCIIRDC operates across specialized domains while maintaining a visionary leadership structure dedicated to industrial excellence.',
    opsSubtitleAm: 'ማዕከሉ በልዩ የኢንዱስትሪ ዘርፎች ላይ ትኩረት በማድረግ፣ ለላቀ የኢንዱስትሪ ውጤት የሚተጋ አመራር አለው።',
};

/**
 * Service to handle organizational "About Us" data with MySQL backend.
 */
export const aboutService = {
    getAboutContent: async (): Promise<AboutContent> => {
        try {
            const response = await fetch(`${API_BASE_URL}/content/about_content`);
            if (response.ok) {
                const data = await response.json();
                // Ensure arrays and meta exist
                return {
                    ...data,
                    operationalPillars: data.operationalPillars || [],
                    leaders: data.leaders || [],
                    subsectors: data.subsectors || [],
                    sectionMeta: { ...DEFAULT_META, ...(data.sectionMeta ?? {}) }
                };
            }
            throw new Error('About content not found');
        } catch (error) {
            console.error('Failed to fetch about content', error);
            return {
                header: {
                    title: 'Institutional Overview',
                    titleAm: 'የተቋሙ አጠቃላይ እይታ',
                    p1: "Chemical and Construction Inputs Industry Research and Development Center (CCIIRDC) is the primary governmental institution dedicated to the technical advancement of Ethiopia's industrial base.",
                    p1Am: 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል በኢትዮጵያ የኢንዱስትሪ ሚኒስቴር ስር የተቋቋመ ግንባር ቀደም ተቋም ሲሆን፣ ዋና ዓላማውም በኬሚካል እና በኮንስትራክሽን ግብዓቶች ዘርፍ ኢንዱስትሪዎችን በቴክኒክ እና በምርምር ማብቃት ነው።',
                    p2: 'We specialize in modernizing the chemical synthesis and construction material sectors through advanced R&D, international laboratory standards, and strategic policy development.',
                    p2Am: 'ማዕከሉ በላቀ ምርምር እና ልማት፣ በዓለም አቀፍ ደረጃቸውን የጠበቁ የላቦራቶሪ ምርመራዎች እና ስልታዊ የፖሊሲ ጥናቶች አማካኝነት የኬሚካል ውህደት እና የኮንስትራክሽን ማቴሪያል ዘርፎችን የማዘመን ስራ ይሰራል ሆኖ ያከናውናል።',
                    stats: { value: '15+', label: 'Sector Accreditations', labelAm: 'የዘርፉ የጥራት እውቅናዎች' }
                },
                operationalPillars: [
                    { id: 'm1', title: 'Industrial Self-Reliance', titleAm: 'የኢንዱስትሪ ራስን መቻል', desc: "To pioneer local alternatives for imported chemical and construction inputs, ensuring national self-reliance and economic resilience.", descAm: 'ከውጭ የሚገቡ የኬሚካል እና የኮንስትራክሽን ግብዓቶችን በአገር ውስጥ ምርቶች ለመተካት ፈር ቀዳጅ ስራዎችን በመስራት አገራዊ ራስን መቻልን እና የኢኮኖሚ ጥንካሬን ማረጋገጥ።', ref: 'MISSION' },
                    { id: 'v1', title: 'African Research Hub', titleAm: 'የአፍሪካ የምርምር ማዕከል', desc: "To become the continent's most advanced center for chemical engineering and construction material science by 2030.", descAm: 'እ.ኤ.አ. በ2030 በአህጉሪቱ የላቀ የኬሚካል ኢንጂነሪንግ እና የኮንስትራክሽን ማቴሪያል ሳይንስ የምርምር ማዕከል መሆን።', ref: 'VISION' }
                ],
                strategicPillar: { title: '', titleAm: '', desc: '', descAm: '', points: [], pointsAm: [] },
                leaders: [],
                subsectors: [
                    { id: 'ss1', title: 'Chemical Input R&D',        titleAm: 'የኬሚካል ግብዓት ምርምርና ልማት',             desc: 'Developing local industrial reagents, catalysts, and essential chemical compositions for the textile and pharmaceutical industries.', descAm: 'ለጨርቃ ጨርቅ እና ለመድኃኒት ኢንዱስትሪዎች የሚሆኑ የአገር ውስጥ የኢንዱስትሪ ሪአጀንቶችን፣ ካታሊስቶችን እና መሰረታዊ የኬሚካል ውህዶችን ማልማት።', icon: 'FlaskConical' },
                    { id: 'ss2', title: 'Construction Material Science',  titleAm: 'የኮንስትራክሽን ማቴሪያል ሳይንስ',         desc: 'Advancing the technology of high-performance cement, sustainable ceramics, and low-cost eco-friendly building materials.', descAm: 'ከፍተኛ አፈፃፀም ያላቸው የሲሚንቶ አይነቶች፣ ዘላቂ ሴራሚክስ እና አነስተኛ ዋጋ ያላቸው ለአካባቢ ተስማሚ የሆኑ የግንባታ ቁሳቁሶችን ቴክኖሎጂ ማሳደግ።', icon: 'Building2' },
                    { id: 'ss3', title: 'Industrial Quality Assurance',   titleAm: 'የኢንዱስትሪ ጥራት ማረጋገጫ', desc: 'Providing ISO-certified testing for physical and chemical properties of construction inputs and industrial reagents.', descAm: 'ለኮንስትራክሽን ግብዓቶች እና ለኢንዱስትሪ ሪአጀንቶች አካላዊ እና ኬሚካላዊ ባህሪያት በISO እውቅና የተሰጠው የምርመራ አገልግሎት መስጠት።', icon: 'ShieldCheck' },
                    { id: 'ss4', title: 'Sectoral Policy Advisory',     titleAm: 'የዘርፉ ፖሊሲ ምክረ ሃሳብ',             desc: 'Synthesizing technical data to provide the government with strategic directions for the chemical and construction industry landscape.', descAm: 'ለመንግስት የኬሚካል እና የኮንስትራክሽን ኢንዱስትሪ ዘርፍ ስልታዊ አቅጣጫዎችን ለማሳየት ቴክኒካዊ መረጃዎችን በማቀናጀት የፖሊሲ ሃሳቦችን ማቅረብ።', icon: 'ScrollText' }
                ],
                sectionMeta: DEFAULT_META,
            };
        }
    },

    updateAboutContent: async (content: AboutContent): Promise<void> => {
        await fetch(`${API_BASE_URL}/content/about_content`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(content)
        });
    }
};
