export interface ContactContent {
    header: {
        title: string;
        titleAm: string;
        subtitle: string;
        subtitleAm: string;
    };
    details: {
        hq: { title: string; titleAm: string; value: string; valueAm: string };
        hotline: { title: string; titleAm: string; value: string };
        email: { title: string; titleAm: string; value: string };
        digital: { title: string; titleAm: string; value: string };
    };
    /** Optional: opening hours (free text, line breaks kept) and a link to a map. Shown only when filled in. */
    hours?: string;
    hoursAm?: string;
    mapUrl?: string;
    directAccess: {
        title: string;
        titleAm: string;
        desc: string;
        descAm: string;
        cta: string;
        ctaAm: string;
    };
    form: {
        title: string;
        titleAm: string;
        labels: {
            name: string;
            nameAm: string;
            email: string;
            emailAm: string;
            subject: string;
            subjectAm: string;
            message: string;
            messageAm: string;
            submit: string;
            submitAm: string;
        };
        placeholders: {
            name: string;
            nameAm: string;
            email: string;
            emailAm: string;
            subject: string;
            subjectAm: string;
            message: string;
            messageAm: string;
        };
    };
}



const defaultContent: ContactContent = {
    header: {
        title: "Institutional Connectivity",
        titleAm: "ተቋማዊ ትስስር",
        subtitle: "Seeking specialized chemical consulting or construction R&D partnership? Initiate the conversation with our technical division.",
        subtitleAm: "ልዩ የኬሚካል ምክር ወይም የኮንስትራክሽን ምርምር እና ልማት ሽርክና ይፈልጋሉ? ከቴክኒክ ክፍላችን ጋር ውይይቱን ይጀምሩ።",
    },
    details: {
        hq: {
            title: "Headquarters",
            titleAm: "ዋና መሥሪያ ቤት",
            value: "Kaliti, Industrial Zone, Addis Ababa",
            valueAm: "ቃሊቲ፣ ኢንዱስትሪ ዞን፣ አዲስ አበባ"
        },
        hotline: {
            title: "Hotline",
            titleAm: "የስልክ መስመር",
            value: "+251 11-4XX-XXXX"
        },
        email: {
            title: "Official Mail",
            titleAm: "ይፋዊ ኢሜይል",
            value: "info@cciirdc.gov.et"
        },
        digital: {
            title: "Digital Access",
            titleAm: "ዲጂታል መድረክ",
            value: "www.cciirdc.gov.et"
        }
    },
    directAccess: {
        title: "Technical Support Access",
        titleAm: "የቴክኒክ ድጋፍ ተደራሽነት",
        desc: "Our industrial support desk is operational during working hours for critical sectoral enquiries.",
        descAm: "የእኛ የኢንዱስትሪ ድጋፍ ዴስክ ለወሳኝ የዘርፉ ጥያቄዎች በስራ ሰዓት ክፍት ነው።",
        cta: "Request Consultation",
        ctaAm: "ምክር ይጠይቁ"
    },
    form: {
        title: "Professional Enquiry",
        titleAm: "የሙያዊ ጥያቄ ቅጽ",
        labels: {
            name: "Full Name",
            nameAm: "ሙሉ ስም",
            email: "Work Email",
            emailAm: "የስራ ኢሜይል",
            subject: "Inquiry Category",
            subjectAm: "የጥያቄው ዘርፍ",
            message: "Detailed Inquiry",
            messageAm: "ዝርዝር መግለጫ",
            submit: "Submit Request",
            submitAm: "ጥያቄውን ላክ"
        },
        placeholders: {
            name: "e.g. Dr. Solomon Tekle",
            nameAm: "ምሳሌ፦ ዶ/ር ሰለሞን ተክሌ",
            email: "solomon@industry.com",
            emailAm: "solomon@industry.com",
            subject: "Cement Quality Testing",
            subjectAm: "የሲሚንቶ ጥራት ምርመራ",
            message: "Describe your industrial requirement...",
            messageAm: "የኢንዱስትሪ ፍላጎትዎን እዚህ ይግለጹ..."
        }
    }
};

import { api } from '../lib/apiConfig';

export const contactService = {
    getContactContent: async (): Promise<ContactContent> => {
        try {
            return (await api.get<ContactContent>('/content/contact_content')).data;
        } catch (error) {
            console.error("Failed to fetch contact content", error);
            return defaultContent;
        }
    },
    updateContactContent: async (content: ContactContent): Promise<void> => {
        await api.post('/content/contact_content', content);
    }
};
