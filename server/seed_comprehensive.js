const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function seed() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        console.log("Starting comprehensive industrial sector seeding...");

        // ── 1. Home Content ──
        const homeContent = {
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
            alliancesTitle: "Strategic Industrial Alliances",
            alliancesTitleAm: "ስልታዊ የኢንዱስትሪ ትስስር",
            alliancesSubtitle: "Collaborating with global leaders in chemical engineering and construction material science.",
            alliancesSubtitleAm: "በኬሚካል ኢንጂነሪንግ እና በኮንስትራክሽን ማቴሪያል ሳይንስ ከዓለም አቀፍ መሪዎች ጋር በመተባበር።",
            rdTitle: "Sectoral R&D Focus",
            rdTitleAm: "የዘርፉ ምርምር እና ልማት ትኩረት",
            rdDesc: "Pioneering breakthroughs in industrial input technology.",
            rdDescAm: "በኢንዱስትሪ ግብዓት ቴክኖሎጂ ፈር ቀዳጅ ስኬቶችን ማስመዝገብ።",
            viewProjectText: "Explore Project", viewProjectTextAm: "ፕሮጀክቱን ያስሱ",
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

        // ── 2. About Content ──
        const aboutContent = {
            header: {
                title: 'Institutional Overview',
                titleAm: 'የተቋሙ አጠቃላይ እይታ',
                p1: "Chemical and Construction Inputs Industry Research and Development Center (CCIIRDC) is the primary governmental institution dedicated to the technical advancement of Ethiopia's industrial base.",
                p1Am: 'የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል በኢትዮጵያ የኢንዱስትሪ ሚኒስቴር ስር የተቋቋመ ግንባር ቀደም ተቋም ሲሆን፣ ዋና ዓላማውም በኬሚካል እና በኮንስትራክሽን ግብዓቶች ዘርፍ ኢንዱስትሪዎችን በቴክኒክ እና በምርምር ማብቃት ነው።',
                p2: "We specialize in modernizing the chemical synthesis and construction material sectors through advanced R&D, international laboratory standards, and strategic policy development.",
                p2Am: "ማዕከሉ በላቀ ምርምር እና ልማት፣ በዓለም አቀፍ ደረጃቸውን የጠበቁ የላቦራቶሪ ምርመራዎች እና ስልታዊ የፖሊሲ ጥናቶች አማካኝነት የኬሚካል ውህደት እና የኮንስትራክሽን ማቴሪያል ዘርፎችን የማዘመን ስራ ይሰራል ሆኖ ያከናውናል።",
                stats: { value: '15+', label: 'Sector Accreditations', labelAm: 'የዘርፉ የጥራት እውቅናዎች' }
            },
            operationalPillars: [
                { id: 'm1', title: 'Industrial Self-Reliance', titleAm: 'የኢንዱስትሪ ራስን መቻል', desc: "To pioneer local alternatives for imported chemical and construction inputs, ensuring national self-reliance and economic resilience.", descAm: 'ከውጭ የሚገቡ የኬሚካል እና የኮንስትራክሽን ግብዓቶችን በአገር ውስጥ ምርቶች ለመተካት ፈር ቀዳጅ ስራዎችን በመስራት አገራዊ ራስን መቻልን እና የኢኮኖሚ ጥንካሬን ማረጋገጥ።', ref: 'MISSION' },
                { id: 'v1', title: 'African Research Hub', titleAm: 'የአፍሪካ የምርምር ማዕከል', desc: "To become the continent's most advanced center for chemical engineering and construction material science by 2030.", descAm: 'እ.ኤ.አ. በ2030 በአህጉሪቱ የላቀ የኬሚካል ኢንጂነሪንግ እና የኮንስትራክሽን ማቴሪያል ሳይንስ የምርምር ማዕከል መሆን።', ref: 'VISION' }
            ],
            sectionMeta: {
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
            },
            strategicPillar: {
                title: 'Strategic Industrial Outlook',
                titleAm: 'ስልታዊ የኢንዱስትሪ እይታ',
                desc: 'Our roadmap focuses on technical innovation, human capital development, and policy synthesis to drive national growth.',
                descAm: 'የእኛ ፍኖተ ካርታ አገራዊ ዕድገትን ለማምጣት በቴክኒክ ፈጠራ፣ በሰው ኃይል ልማት እና በፖሊሲ ቅንጅት ላይ ያተኩራል።',
                points: ['Technical Innovation', 'Human Capital', 'Policy Synthesis'],
                pointsAm: ['ቴክኒካዊ ፈጠራ', 'የሰው ኃይል ልማት', 'የፖሊሲ ቅንጅት']
            },
            leaders: [
                {
                    id: 'L1',
                    name: 'Executive Director',
                    nameAm: 'ዋና ዳይሬክተር',
                    role: 'Center Management',
                    roleAm: 'የማዕከሉ አመራር',
                    bio: 'Dedicated to industrial excellence and technical modernization.',
                    bioAm: 'ለኢንዱስትሪ ልቀት እና ለቴክኒክ ዘመናዊነት የተሰጡ።',
                    image: 'https://ui-avatars.com/api/?name=Director&background=059669&color=fff&size=400'
                }
            ],
            subsectors: [
                { id: 'ss1', title: 'Chemical Input R&D',        titleAm: 'የኬሚካል ግብዓት ምርምርና ልማት',             desc: 'Developing local industrial reagents and catalysts.', descAm: 'ለኢንዱስትሪ የሚሆኑ የአገር ውስጥ ሪአጀንቶችን እና ካታሊስቶችን ማልማት።', icon: 'FlaskConical' },
                { id: 'ss2', title: 'Construction Material Science',  titleAm: 'የኮንስተራክሽን ማቴሪያል ሳይንስ',         desc: 'Advancing the technology of sustainable building materials.', descAm: 'ዘላቂ የግንባታ ቁሳቁሶችን ቴክኖሎጂ ማሳደግ።', icon: 'Cpu' }
            ]
        };

        // ── 3. Headers ──
        const newsHeader = {
            title: "Industrial Intelligence",
            titleAm: "የኢንዱስትሪ መረጃዎች",
            subtitle: "The latest R&D breakthroughs, quality certifications, and strategic developments in the chemical and construction sectors.",
            subtitleAm: "በኬሚካል እና በኮንስትራክሽን ዘርፎች የቅርብ ጊዜ የምርምር ስኬቶች፣ የጥራት ማረጋገጫዎች እና ስልታዊ ለውጦች።",
        };

        const servicesHeader = {
            title: "Industrial Service Matrix",
            titleAm: "የኢንዱስትሪ አገልግሎት ማውጫ",
            subtitle: "Comprehensive institutional solutions driving national chemical synthesis and construction material excellence.",
            subtitleAm: "ብሔራዊ የኬሚካል ውህደት እና የኮንስትራክሽን ማቴሪያል የላቀ ደረጃን የሚያንቀሳቅሱ አጠቃላይ ተቋማዊ መፍትሄዎች።",
        };

        const resourcesHeader = {
            title: "Industrial Knowledge Archive",
            titleAm: "የኢንዱስትሪ ዕውቀት ማህደር",
            subtitle: "Access the central repository for chemical safety standards, construction material metrics, and sectoral policy documentation.",
            subtitleAm: "የኬሚካል ደህንነት ደረጃዎችን፣ የኮንስትራክሽን ማቴሪያል መለኪያዎችን እና የዘርፉን የፖሊሲ ሰነዶች ከማዕከላዊ ማከማቻው ያግኙ።",
        };

        const galleryHeader = {
            title: "Industrial Visual Archive",
            titleAm: "የኢንዱስትሪ ምስል ማህደር",
            subtitle: "Visual records of our chemical R&D breakthroughs, construction material milestones, and collaborative industrial projects.",
            subtitleAm: "የኬሚካል ምርምር ስኬቶቻችን፣ የኮንስትራክሽን ማቴሪያል ክንውኖቻችን እና የጋራ የኢንዱስትሪ ፕሮጀክቶቻችን የእይታ መዝገቦች።",
            categories: [
                { id: 'ALL', label: 'All', labelAm: 'ሁሉም' },
                { id: 'EVENT', label: 'Events', labelAm: 'ኩነቶች' },
                { id: 'SEMINAR', label: 'Seminars', labelAm: 'ሴሚናሮች' },
                { id: 'EXHIBITION', label: 'Exhibitions', labelAm: 'ኤግዚቢሽኖች' },
                { id: 'PROJECT', label: 'Projects', labelAm: 'ፕሮጀክቶች' },
                { id: 'WORKSHOP', label: 'Workshops', labelAm: 'ወርክሾፖች' },
            ]
        };

        // ── 4. News Items ──
        const newsItems = [
            {
                id: "N-001",
                title: "CCIIRDC Develops High-Performance Low-Carbon Cement Alternative",
                titleAm: "ማዕከሉ ከፍተኛ ጥንካሬ ያለው እና ዝቅተኛ ካርበን የሚለቅ የሲሚንቶ አማራጭ አበለፀገ",
                date: "March 15, 2026",
                category: "R&D",
                description: "A sustainable breakthrough in construction materials using local volcanic ash components.",
                description_am: "የአገር ውስጥ የእሳተ ገሞራ አመድ ግብዓቶችን በመጠቀም በኮንስትራክሽን ማቴሪያል ዘርፍ የተገኘ ዘላቂ ስኬት።",
                content: "CCIIRDC researchers have successfully piloted a new cement blend that reduces CO2 emissions by 30% while maintaining superior structural integrity. By utilizing Ethiopia's vast volcanic ash deposits, the center aims to provide a cost-effective and eco-friendly alternative for the construction industry, significantly reducing the environmental footprint of national infrastructure projects.",
                content_am: "የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል (CCIIRDC) ተመራማሪዎች የካርበን ልቀትን በ30 በመቶ የሚቀንስ እና የጥንካሬ ደረጃው የላቀ የሆነ አዲስ የሲሚንቶ ውህደት በሙከራ ደረጃ አበልፅገዋል። የአገር ውስጥ የእሳተ ገሞራ አመድን በመጠቀም ማዕከሉ ለኮንስትራክሽን ኢንዱስትሪው አነስተኛ ዋጋ ያለው እና ለአካባቢ ተስማሚ የሆነ አማራጭ ለማቅረብ አቅዷል።",
                image_url: "https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=1200"
            }
        ];

        // ── 5. Services ──
        const services = [
            {
                id: "S-001",
                title: "Chemical Synthesis R&D",
                title_am: "የኬሚካል ውህደት ምርምርና ልማት",
                description: "Executing high-precision industrial chemical research to develop local reagents and catalysts.",
                description_am: "የአገር ውስጥ ሪአጀንቶችን እና ካታሊስቶችን ለማልማት ከፍተኛ ትክክለኛነት ያለው የኢንዱስትሪ ኬሚካል ምርምር ማካሄድ።",
                category: "CHEMICAL-RESEARCH",
                tag: "R&D",
                image_url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop",
                details: "Specializing in organic synthesis, polymer chemistry, and industrial reagent optimization.",
                details_am: "በኦርጋኒክ ውህደት፣ በፖሊመር ኬሚስትሪ እና በኢንዱስትሪ ሪአጀንት ማሻሻያ ላይ የተሰማራ።"
            }
        ];

        const footerContent = {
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

        const brandContent = {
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

        // ── Execute Seeding ──

        // Site Content
        const contentKeys = [
            { key: 'home_content', data: homeContent },
            { key: 'about_content', data: aboutContent },
            { key: 'news_header', data: newsHeader },
            { key: 'services_header', data: servicesHeader },
            { key: 'resources_header', data: resourcesHeader },
            { key: 'gallery_header', data: galleryHeader },
            { key: 'footer_content', data: footerContent },
            { key: 'brand_content', data: brandContent }
        ];

        for (const c of contentKeys) {
            await pool.query(
                'INSERT INTO site_content (content_key, content_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_data = ?',
                [c.key, JSON.stringify(c.data), JSON.stringify(c.data)]
            );
        }

        // Clear and Seed News (Optional: keep existing or insert ignore)
        for (const item of newsItems) {
            await pool.query(
                'INSERT INTO news (id, title, title_am, description, description_am, content, content_am, date, category, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), title_am=VALUES(title_am)',
                [item.id, item.title, item.titleAm, item.description, item.description_am, item.content, item.content_am, item.date, item.category, item.image_url]
            );
        }

        // Clear and Seed Services
        for (const s of services) {
            await pool.query(
                'INSERT INTO services (id, title, title_am, description, description_am, category, tag, image_url, details, details_am) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), title_am=VALUES(title_am)',
                [s.id, s.title, s.title_am, s.description, s.description_am, s.category, s.tag, s.image_url, s.details, s.details_am]
            );
        }

        console.log("Comprehensive seeding completed successfully.");

    } catch (err) {
        console.error("Seeding failed:", err);
    } finally {
        await pool.end();
    }
}

seed();
