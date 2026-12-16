const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = require('./db');

const initialNews = [
    {
        id: "CCIIRDC-ESTABLISHED-2026",
        title: "CCIIRDC Pioneers Innovation in Ethiopian Industrial Sector",
        titleAm: "የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል በኢትዮጵያ ኢንዱስትሪ ዘርፍ ፈጠራን እየመራ ነው",
        date: "March 16, 2026",
        category: "Industry",
        description: "Modernizing Ethiopia's industrial sector through advanced research and technical support.",
        descriptionAm: "የኢትዮጵያን የኢንዱስትሪ ዘርፍ በላቀ ምርምር እና ቴክኒካዊ ድጋፍ ማዘመን።",
        content: `Addis Ababa — The Chemical and Construction Inputs Industry Research and Development Center (CCIIRDC) is the cornerstone of Ethiopia's journey to becoming a global industrial hub. By providing state-of-the-art laboratory services and technical training, we empower local manufacturers to compete internationally.`,
        contentAm: `አዲስ አበባ — የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል (CCIIRDC) ኢትዮጵያ ዓለም አቀፍ የኢንዱስትሪ ማዕከል ለመሆን ለምታደርገው ጉዞ የመሠረት ድንጋይ ነው። የላቁ የላቦራቶሪ አገልግሎቶችን እና ቴክኒካዊ ስልጠናዎችን በመስጠት፣ የአገር ውስጥ አምራቾች በዓለም አቀፍ ደረጃ ተወዳዳሪ እንዲሆኑ እናደርጋለን።`,
        imageUrl: "/images/factory.png"
    }
];

const initialServices = [
    {
        id: '1',
        title: "Research & Development (R&D)",
        titleAm: "የምርምርና ልማት (R&D) ሥራዎች",
        description: "Improving raw material quality and exploring alternative fibers like Enset and Banana.",
        descriptionAm: "የጥሬ ዕቃ ጥናት፦ የአገር ውስጥ የጥጥ ምርትን ጥራት ማሻሻልና አማራጭ የቃጫ ዓይነቶችን (ለምሳሌ፦ እንሰት፣ ሙዝ) ለጨርቃጨርቅ ግብዓትነት የመጠቀም ምርምር።",
        tag: "R&D",
        details: "We focus on production process improvement to enhance factory productivity and innovate with local biological fibers.",
        detailsAm: "የፋብሪካዎችን የማምረት አቅም ለማሳደግ የሚያስችሉ አዳዲስ አሰራሮችን ማጥናት እና በአገር በቀል የቃጫ አይነቶች ላይ ምርምር ማድረግ ላይ እናተኩራለን።",
        category: "RESEARCH",
        imageUrl: "/images/lab.png"
    },
    {
        id: '2',
        title: "Laboratory & Quality Control",
        titleAm: "የላቦራቶሪና የጥራት ቁጥጥር አገልግሎት",
        description: "International standard testing for fiber, yarn, and fabric quality.",
        descriptionAm: "የጨርቃጨርቅ ውጤቶችን ዓለም አቀፍ ደረጃቸውን የጠበቁ መሆናቸውን ማረጋገጥ።",
        tag: "Quality",
        details: "Comprehensive analysis of strength, color fastness, and texture for fibers, yarns, and finished fabrics.",
        detailsAm: "የቃጫ (Fiber)፣ የፈትል (Yarn) እና የጨርቅ (Fabric) ጥንካሬ፣ ቀለምና ጥራት ምርመራ ማካሄድ።",
        category: "LABORATORY",
        imageUrl: "/images/lab.png"
    },
    {
        id: '3',
        title: "Technical Support & Consultancy",
        titleAm: "የቴክኒክ ድጋፍና ምክረ-ሀሳብ",
        description: "Expert guidance for machinery selection and factory foundation.",
        descriptionAm: "ለአዳዲስ ፋብሪካዎች የመሰረት ድንጋይ ዝግጅትና የማሽነሪዎች መረጣ ላይ ድጋፍ ማድረግ።",
        tag: "Advisory",
        details: "Solving technical bottlenecks in the production process and providing feasibility studies for new investments.",
        detailsAm: "በማምረት ሂደት ውስጥ ለሚያጋጥሙ ቴክኒካዊ ችግሮች መፍትሄ መስጠት እና ለአዳዲስ ኢንቨስትመንቶች የአዋጭነት ጥናት ማቅረብ።",
        category: "CONSULTANCY",
        imageUrl: "/images/factory.png"
    },
    {
        id: '4',
        title: "Capacity Building & Training",
        titleAm: "የአቅም ግንባታና ስልጠና",
        description: "Professional training for the textile industry workforce.",
        descriptionAm: "በዘርፉ ለተሰማሩ ባለሙያዎች በአመራር፣ በቴክኒክ አጠቃቀምና በጥራት ቁጥጥር ዙሪያ አጫጭር ስልጠናዎችን መስጠት።",
        tag: "Training",
        details: "Strengthening the link between industry and educational institutions through hands-on technical training.",
        detailsAm: "የኢንዱስትሪውንና የትምህርት ተቋማትን ትስስር ማጠናከር እና በተግባር የተደገፈ ቴክኒካዊ ስልጠና መስጠት።",
        category: "EDUCATION",
        imageUrl: "/images/weaving.png"
    }
];

const initialResources = [
    { id: '1', title: "Ethiopian Textile Roadmap 2030", type: "POLICY", size: "3.2 MB", date: "Jan 2026", url: "#" },
    { id: '2', title: "Cotton Quality Standards Handbook", type: "TECHNICAL", size: "1.5 MB", date: "Dec 2025", url: "#" }
];

const initialGallery = [
    {
        id: '1',
        title: "Traditional Weaving Workshop",
        titleAm: "የባህላዊ ሽመና አውደ ጥናት",
        description: "Showcasing the integration of traditional Ethiopian weaving techniques with modern quality standards.",
        descriptionAm: "የኢትዮጵያን ባህላዊ የሽመና ጥበብ ከዘመናዊ የጥራት ደረጃዎች ጋር የማቀናጀት ስራ ማሳያ።",
        date: "February 10, 2026",
        category: "WORKSHOP",
        location: "Addis Ababa, CCIIRDC Center",
        locationAm: "አዲስ አበባ፣ CCIIRDC ማዕከል",
        imageUrl: "/images/weaving.png"
    }
];

const homeContent = {
    heroSlides: [
        {
            id: 'hero-1',
            title: "Modernizing the Industrial Sector",
            titleAm: "የኢንዱስትሪ ዘርፍን ማዘመን",
            subtitle: "CCIIRDC: Driving research and excellence in Ethiopia's chemical & construction sector.",
            subtitleAm: "CCIIRDC: በኢትዮጵያ የኬሚካልና ኮንስትራክሽን ዘርፍ ምርምርን እና ጥራትን ማራመድ።",
            image: "/images/factory.png",
            accent: "text-amber-600"
        },
        {
            id: 'hero-2',
            title: "Advanced Research Labs",
            titleAm: "የላቁ የምርምር ላቦራቶሪዎች",
            subtitle: "Ensuring global quality standards for Ethiopian textile exports.",
            subtitleAm: "ለኢትዮጵያ የጨርቃጨርቅ ኤክስፖርት ዓለም አቀፍ የጥራት ደረጃዎችን ማረጋገጥ።",
            image: "/images/lab.png",
            accent: "text-blue-600"
        }
    ],
    strategy: {
        missionDirective: "Our Mandate",
        missionDirectiveAm: "የእኛ ተግባር",
        title: "Textile Sector Modernization",
        titleAm: "የጨርቃጨርቅ ዘርፍ ማዘመኛ",
        desc: "CCIIRDC is dedicated to enhancing the competitiveness of Ethiopia's industrial sector through technical support and innovation.",
        descAm: "CCIIRDC በቴክኒክ ድጋፍ እና በፈጠራ የኢትዮጵያን ኢንዱስትሪ ተወዳዳሪነት ለማሳደግ ቆርጦ ተነስቷል።",
        phaseProgress: 80,
        imageUrl: "/images/weaving.png",
        aiTitle: "Sustainable Fibers",
        aiTitleAm: "ዘላቂ ቃጫዎች",
        aiDesc: "Exploring Enset and Banana fibers.",
        aiDescAm: "የእንሰት እና ሙዝ ቃጫዎችን ማጥናት።",
        dataTitle: "Quality Assurance",
        dataTitleAm: "የጥራት ማረጋገጫ",
        dataDesc: "ISO Certified laboratory testing.",
        dataDescAm: "የ ISO የምስክር ወረቀት ያለው የላቦራቶሪ ምርመራ።"
    },
    partners: [
        { id: 'p1', name: "CCIIRDC", nameAm: "CCIIRDC", logoType: 'Cpu' }
    ],
    rdWorks: [
        {
            id: 'rd1',
            title: "Alternative Fiber Research",
            titleAm: "አማራጭ የቃጫ ምርምር",
            tag: "R&D",
            tagAm: "ምርምር",
            description: "Converting agricultural by-products like banana stems into usable textile fibers.",
            descriptionAm: "እንደ ሙዝ ግንድ ያሉ የግብርና ተረፈ ምርቶችን ወደ ጥቅም ላይ ሊውሉ የሚችሉ የጨርቃጨርቅ ቃጫዎች መቀየር።"
        }
    ],
    feedback: {
        title: "Stakeholder Feedback",
        titleAm: "የባለድርሻ አካላት አስተያየት",
        rateUs: "Rate Our Services",
        rateUsAm: "አገልግሎታችንን ይገምግሙ"
    },
    headlines: [
        { id: 'h1', text: "CCIIRDC completes national sector survey", textAm: "CCIIRDC ብሔራዊ የዘርፍ ጥናትን አጠናቀቀ" }
    ]
};

const aboutContent = {
    header: {
        title: "About CCIIRDC",
        titleAm: "ስለ CCIIRDC",
        p1: "Chemical and Construction Inputs Industry Research and Development Center (CCIIRDC) is a government institution established to modernize Ethiopia's industrial sector.",
        p1Am: "የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል (CCIIRDC) በኢትዮጵያ ኢንዱስትሪ ዘርፍን ለማዘመንና ተወዳዳሪነቱን ለማሳደግ የተቋቋመ የመንግስት ተቋም ነው።",
        p2: "We provide technical support, research, and training services to factories and investors in the sector.",
        p2Am: "ማዕከሉ በዘርፉ ላይ ለተሰማሩ ፋብሪካዎችና ባለሀብቶች የቴክኒክ ድጋፍ፣ የምርምር ሥራዎችና የስልጠና አገልግሎቶችን ይሰጣል።",
        stats: { value: "150+", label: "Factories Supported", labelAm: "ድጋፍ የተደረገላቸው ፋብሪካዎች" }
    },
    operationalPillars: [
        { id: 'p1', title: "Research & Development", titleAm: "ምርምርና ልማት", desc: "Leading innovation in industrial inputs.", descAm: "በኢንዱስትሪ ግብዓቶች ላይ ፈጠራን መምራት።", ref: "CCIIRDC-RD-01" },
        { id: 'p2', title: "Technical Advisory", titleAm: "ቴክኒካዊ ምክር", desc: "Expert manufacturing guidance.", descAm: "የባለሙያ የማምረት መመሪያ።", ref: "CCIIRDC-TA-02" }
    ],
    strategicPillar: {
        title: "Strategic Vision", titleAm: "ስትራቴጂካዊ ራዕይ",
        desc: "To be a center of excellence in textile technology in East Africa.", descAm: "በምስራቅ አፍሪካ የጨርቃጨርቅ ቴክኖሎጂ የልህቀት ማዕከል መሆን።",
        points: ["Sustainability", "Innovation", "Quality"], pointsAm: ["ዘላቂነት", "ፈጠራ", "ጥራት"]
    },
    leaders: [
        { id: 'l1', name: "Abebe Kebede", nameAm: "አበበ ከበደ", role: "Director General", roleAm: "ዋና ዳይሬክተር", bio: "Leading the center's mission to revolutionize the textile industry.", bioAm: "የጨርቃጨርቅ ኢንዱስትሪውን አብዮት ለማምጣት የማዕከሉን ተልዕኮ መምራት።", image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600" }
    ]
};

const servicesHeader = {
    title: "Our Services",
    titleAm: "አገልግሎቶቻችን",
    subtitle: "Specialized support for the textile and apparel industry.",
    subtitleAm: "ለጨርቃጨርቅ እና አልባሳት ኢንዱስትሪ ልዩ ድጋፍ።"
};

const newsHeader = {
    title: "News & Announcements",
    titleAm: "ዜና እና ማስታወቂያዎች",
    subtitle: "Latest updates from the Ethiopian textile sector.",
    subtitleAm: "ከኢትዮጵያ የጨርቃጨርቅ ዘርፍ የቅርብ ጊዜ መረጃዎች።"
};

const galleryHeader = {
    title: "Gallery",
    titleAm: "ጋለሪ",
    subtitle: "Documentation of our research and field work.",
    subtitleAm: "የምርምር እና የመስክ ስራዎቻችን ሰነድ።"
};

const resourcesHeader = {
    title: "Resource Center",
    titleAm: "የመረጃ ማዕከል",
    subtitle: "Technical documents and industry reports.",
    subtitleAm: "ቴክኒካዊ ሰነዶች እና የኢንዱስትሪ ሪፖርቶች።"
};

const contactContent = {
    header: {
        title: "Contact Us",
        titleAm: "ያግኙን",
        subtitle: "Get in touch with our experts for technical support and inquiries.",
        subtitleAm: "ለቴክኒክ ድጋፍ እና ለጥያቄዎች ከባለሙያዎቻችን ጋር ይገናኙ።",
    },
    details: {
        hq: {
            title: "Headquarters",
            titleAm: "ዋና መሥሪያ ቤት",
            value: "Addis Ababa, Ethiopia",
            valueAm: "አዲስ አበባ፣ ኢትዮጵያ"
        },
        hotline: {
            title: "Phone",
            titleAm: "ስልክ",
            value: "+251 11-XXX-XXXX"
        },
        email: {
            title: "Email",
            titleAm: "ኢሜይል",
            value: "info@cciirdc.gov.et"
        },
        digital: {
            title: "Website",
            titleAm: "ድረ-ገጽ",
            value: "www.tidrc.gov.et"
        }
    },
    directAccess: {
        title: "Technical Support Desk",
        titleAm: "የቴክኒክ ድጋፍ ዴስክ",
        desc: "Available for industry consultations.",
        descAm: "ለኢንዱስትሪ ምክክር ዝግጁ ነው።",
        cta: "Contact Support",
        ctaAm: "ድጋፍ ያግኙ"
    },
    form: {
        title: "Enquiry Form",
        titleAm: "የጥያቄ ቅጽ",
        labels: {
            name: "Full Name",
            nameAm: "ሙሉ ስም",
            email: "Email Address",
            emailAm: "ኢሜይል አድራሻ",
            subject: "Subject",
            subjectAm: "ርዕስ",
            message: "Message",
            messageAm: "መልዕክት",
            submit: "Send Message",
            submitAm: "መልዕክት ላክ"
        },
        placeholders: {
            name: "e.g. Abebe Balcha",
            nameAm: "ምሳሌ፦ አበበ ባልቻ",
            email: "abebe@company.com",
            emailAm: "abebe@company.com",
            subject: "Service Inquiry",
            subjectAm: "የአገልግሎት ጥያቄ",
            message: "How can we help you?",
            messageAm: "እንዴት ልንረዳዎ እንችላለን?"
        }
    }
};

async function migrate() {
    let initPool;
    try {
        console.log("Starting migration...");

        // 1. Create a separate connection without specifying the database to initialize it
        initPool = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            multipleStatements: true
        });

        // 2. Read and execute the schema file to create the database and tables
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log("Creating database and tables from schema.sql...");
        await initPool.query(schema);
        console.log("Schema applied successfully.");
        await initPool.end();

        // 3. Now use the application pool (which has the DB selected) to seed data

        // Seed News
        for (const n of initialNews) {
            await pool.query(
                'INSERT IGNORE INTO news (id, title, title_am, description, description_am, content, content_am, image_url, date, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [n.id, n.title, n.titleAm || '', n.description || '', n.descriptionAm || '', n.content || '', n.contentAm || '', n.imageUrl || '', n.date || '', n.category || '']
            );
        }
        console.log("News seeded.");

        // Seed Services
        for (const s of initialServices) {
            await pool.query(
                'INSERT IGNORE INTO services (id, title, title_am, description, description_am, category, tag, image_url, details, details_am) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [s.id, s.title, s.titleAm || '', s.description || '', s.descriptionAm || '', s.category || '', s.tag || '', s.imageUrl || '', s.details || '', s.detailsAm || '']
            );
        }
        console.log("Services seeded.");

        // Seed Resources
        for (const r of initialResources) {
            await pool.query(
                'INSERT IGNORE INTO resources (id, title, title_am, type, size, date, url) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [r.id, r.title, r.titleAm || '', r.type || '', r.size || '', r.date || '', r.url || '']
            );
        }
        console.log("Resources seeded.");

        // Seed Gallery
        for (const g of initialGallery) {
            await pool.query(
                'INSERT IGNORE INTO gallery (id, title, title_am, description, description_am, date, category, location, location_am, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [g.id, g.title, g.titleAm || '', g.description || '', g.descriptionAm || '', g.date || '', g.category || '', g.location || '', g.locationAm || '', g.imageUrl || '']
            );
        }
        console.log("Gallery seeded.");

        // Seed Site Content (Home, About, Services, News, Gallery, Resources, Contact)
        const contentKeys = [
            { key: 'home_content', data: homeContent },
            { key: 'about_content', data: aboutContent },
            { key: 'services_header', data: servicesHeader },
            { key: 'news_header', data: newsHeader },
            { key: 'gallery_header', data: galleryHeader },
            { key: 'resources_header', data: resourcesHeader },
            { key: 'contact_content', data: contactContent }
        ];

        for (const item of contentKeys) {
            await pool.query(
                'INSERT INTO site_content (content_key, content_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_data = ?',
                [item.key, JSON.stringify(item.data), JSON.stringify(item.data)]
            );
        }
        console.log("Site content seeded.");

        console.log("Migration completed successfully.");
        process.exit(0);
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.error("\n❌ Database Connection Refused!");
            console.error(`Please ensure that your MySQL / WAMP server is running and listening on port ${process.env.DB_PORT || 3306}.`);
            console.error("Current DB_HOST configuration is:", process.env.DB_HOST, "\n");
        } else {
            console.error("Migration failed:", error);
        }
        if (initPool) {
             if (initPool.end) await initPool.end();
             else if (initPool.destroy) initPool.destroy();
        }
        process.exit(1);
    }
}

migrate();
