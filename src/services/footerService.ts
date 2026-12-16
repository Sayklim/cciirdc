import { API_BASE_URL } from '../lib/apiConfig';
import { getAuthHeader } from './userService';

export interface ExternalLink {
    title: string;
    titleAm: string;
    url: string;
}

export interface FooterContent {
    description: string;
    descriptionAm: string;
    phone: string;
    email: string;
    location: string;
    locationAm: string;
    locationSub: string;
    locationSubAm: string;
    facebook: string;
    twitter: string;
    linkedin: string;
    rights: string;
    rightsAm: string;
    externalLinksHead: string;
    externalLinksHeadAm: string;
    externalLinks: ExternalLink[];
    companyName: string;
    companyNameAm: string;
    tagline: string;
    taglineAm: string;
    footerPillars: { en: string; am: string; }[];
    parentOrg: string;
    parentOrgAm: string;
    country: string;
    countryAm: string;
}

export const footerService = {
    getFooterContent: async (): Promise<FooterContent> => {
        try {
            const response = await fetch(`${API_BASE_URL}/content/footer_content`, { cache: 'no-store' });
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.error("Failed to fetch footer content", error);
        }

        return {
            description: "Chemical and Construction Inputs Industry Research and Development Center (CCIIRDC) is dedicated to advancing chemical and construction inputs research and technological excellence in Ethiopia.",
            descriptionAm: "የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል በኢትዮጵያ የኬሚካል እና ኮንስትራክሽን ግብዓቶች ምርምርን እና የቴክኖሎጂ የላቀ ውጤትን ለማሳደግ የቆመ ነው።",
            phone: "+251 11-XXX-XXXX",
            email: "info@cciirdc.gov.et",
            location: "Addis Ababa, Ethiopia",
            locationAm: "አዲስ አበባ፣ ኢትዮጵያ",
            locationSub: "Main Campus, R&D District",
            locationSubAm: "ዋና ቅጥር ግቢ፣ የጥናትና ምርምር ክፍል",
            facebook: "#",
            twitter: "#",
            linkedin: "#",
            rights: "All Rights Reserved.",
            rightsAm: "መብቱ በህግ የተጠበቀ ነው።",
            externalLinksHead: "External Resources",
            externalLinksHeadAm: "ውጫዊ መረጃዎች",
            externalLinks: [
                { title: "Ministry of Industry", titleAm: "የኢንዱስትሪ ሚኒስቴር", url: "https://www.moi.gov.et" },
                { title: "Standard Institute", titleAm: "የኢትዮጵያ የደረጃዎች ኢንስቲትዩት", url: "https://www.ethiostandards.gov.et" },
                { title: "IPDC", titleAm: "የኢንዱስትሪ ፓርኮች ልማት ኮርፖሬሽን", url: "https://www.ipdc.gov.et" }
            ],
            companyName: "CCIIRDC",
            companyNameAm: "የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል",
            tagline: "Research & Development Center",
            taglineAm: "ኢንዱስትሪ ምርምርና ልማት ማዕከል",
            footerPillars: [
                { en: 'Chemical Research',       am: 'የኬሚካል ምርምር' },
                { en: 'Construction Inputs',     am: 'የኮንስትራክሽን ግብዓቶች' },
                { en: 'Material Science',        am: 'የማቴሪያል ሳይንስ' },
                { en: 'Quality Standards',       am: 'የጥራት ደረጃዎች' },
            ],
            parentOrg: "Ministry of Industry",
            parentOrgAm: "የኢንዱስትሪ ሚኒስቴር",
            country: "Ethiopia",
            countryAm: "ኢትዮጵያ"
        };
    },

    updateFooterContent: async (content: FooterContent): Promise<void> => {
        await fetch(`${API_BASE_URL}/content/footer_content`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeader()
            },
            body: JSON.stringify(content)
        });
    }
};
