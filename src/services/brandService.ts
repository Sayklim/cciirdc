import { api } from '../lib/apiConfig';

export interface BrandContent {
    companyName: string;
    companyNameAm: string;
    tagline: string;
    taglineAm: string;
    parentOrg: string;
    parentOrgAm: string;
    country: string;
    countryAm: string;
    logoUrl: string;
    abbreviation: string;
    abbreviationAlt: string;
}

export const brandService = {
    getBrandContent: async (): Promise<BrandContent> => {
        try {
            const response = await api.get<BrandContent>('/content/brand_content');
            return response.data;
        } catch (error) {
            console.error('Failed to fetch brand content', error);
            return {
                companyName: "CCIIRDC",
                companyNameAm: "የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል",
                tagline: "Research & Development Center",
                taglineAm: "ኢንዱስትሪ ምርምርና ልማት ማዕከል",
                parentOrg: "Ministry of Industry",
                parentOrgAm: "የኢንዱስትሪ ሚኒስቴር",
                country: "Ethiopia",
                countryAm: "ኢትዮጵያ",
                logoUrl: "/logo.png",
                abbreviation: "CCI",
                abbreviationAlt: "IRDC"
            };
        }
    },

    updateBrandContent: async (data: BrandContent) => {
        await api.post('/content/brand_content', data);
    }
};
