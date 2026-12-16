export interface ResourceItem {
    id: string;
    title: string;
    titleAm?: string;
    type: string;
    size: string;
    date: string;
    url: string;
    status?: import('../services/types').ContentStatus;
}

export const initialResources: ResourceItem[] = [
    { id: '1', title: "Chemical & Construction Annual Report 2025", titleAm: "የኬሚካል እና ኮንስትራክሽን ዓመታዊ ሪፖርት 2025", type: "ANNUAL", size: "2.8 MB", date: "Jan 2026", url: "#" },
    { id: '2', title: "Ethiopian Standards for Cement & Concrete", titleAm: "የኢትዮጵያ የሲሚንቶ እና ኮንክሪት ደረጃዎች", type: "STANDARD", size: "1.5 MB", date: "Dec 2025", url: "#" },
    { id: '3', title: "Industrial Chemical Handling & Safety Guide", titleAm: "የኢንዱስትሪ ኬሚካል አያያዝ እና ደህንነት መመሪያ", type: "SAFETY", size: "2.1 MB", date: "Feb 2026", url: "#" },
    { id: '4', title: "Strategy for Local Reagent Synthesis 2030", titleAm: "የአገር ውስጥ ሪአጀንት ውህደት ስትራቴጂ 2030", type: "POLICY", size: "3.5 MB", date: "Nov 2025", url: "#" },
    { id: '5', title: "R&D Roadmap for Sustainable Construction", titleAm: "ለዘላቂ ኮንስትራክሽን የምርምርና ልማት መርሃ-ግብር", type: "RESEARCH", size: "4.2 MB", date: "Jan 2026", url: "#" }
];
