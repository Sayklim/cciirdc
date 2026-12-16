const mysql = require('mysql2/promise');
require('dotenv').config();

async function seed() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });
    try {
        const [rows] = await pool.query('SELECT content_data FROM site_content WHERE content_key = "home_content"');
        let data = {};
        if (rows.length > 0) {
            data = rows[0].content_data;
        }

        // Add missing fields if they don't exist
        const defaults = {
            rdTitle: "Research & Development",
            rdTitleAm: "ምርምር እና ልማት",
            rdDesc: "Our R&D division focus areas",
            rdDescAm: "የምርምር እና ልማት ክፍላችን የትኩረት መስኮች",
            alliancesTitle: "Institutional",
            alliancesTitleAm: "ተቋማዊ",
            alliancesSubtitle: "Alliance Matrix",
            alliancesSubtitleAm: "የአጋርነት ትስስር",
            strategy: data.strategy || {
                missionDirective: "Mission Directive",
                missionDirectiveAm: "የተልዕኮ መመሪያ",
                title: "Digital Ethiopia 2030 Strategy",
                titleAm: "ዲጂታል ኢትዮጵያ 2030 ስትራቴጂ",
                desc: "MEIRDC is at the forefront of the national digital transformation.",
                descAm: "ማዕከሉ ለብሔራዊ ዲጂታል ትራንስፎርሜሽን ግንባር ቀደም ነው።",
                phaseProgress: 88,
                imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=90&w=1600",
                phaseLabel: "Phase 01 Status", phaseLabelAm: "ምዕራፍ 01 ሁኔታ",
                aiTitle: "AI Integration", aiTitleAm: "ሰራሽ አስተውሎት ውህደት", aiDesc: "Leveraging domestic neural compute capabilities.", aiDescAm: "የሀገር ውስጥ የኒውራል ኮምፒውቲንግ አቅሞችን መጠቀም።",
                aiModuleLabel: "AI Module", aiModuleLabelAm: "ሰራሽ አስተውሎት ሞጁል",
                dataTitle: "Data Fabric", dataTitleAm: "የመረጃ ትስስር", dataDesc: "Unified institutional datasets for real-time analysis.", dataDescAm: "ለእውነተኛ ጊዜ ትንተና የተዋሃዱ ተቋማዊ የመረጃ ስብስቦች።",
                dataFabricLabel: "Fabric", dataFabricLabelAm: "መዋቅር",
                exploreRoadmapText: "Explore Roadmap", exploreRoadmapTextAm: "ስትራቴጂውን ያስሱ"
            },
            rdTitle: "Research & Development",
            rdTitleAm: "ምርምር እና ልማት",
            rdDesc: "Our R&D division focus areas",
            rdDescAm: "የምርምር እና ልማት ክፍላችን የትኩረት መስኮች",
            viewProjectText: "View Project", viewProjectTextAm: "ፕሮጀክቱን ይመልከቱ",
            feedback: data.feedback || {
                title: "Feedback Lobby",
                titleAm: "የአስተያየት አዳራሽ",
                rateUs: "Rate Our Platform",
                rateUsAm: "የእኛን መድረክ ደረጃ ይስጡት",
                fullNameLabel: "Full Name", fullNameLabelAm: "ሙሉ ስም",
                emailLabel: "Email Address", emailLabelAm: "የኢሜል አድራሻ",
                messageLabel: "Message", messageLabelAm: "መልዕክት",
                submitButtonText: "Submit Report", submitButtonTextAm: "ሪፖርት አቅርብ"
            }
        };

        // Deep merge logic simplified
        data = { ...defaults, ...data };
        // Ensure strategy and feedback objects are merged if they existed partially
        data.strategy = { ...defaults.strategy, ...(data.strategy || {}) };
        data.feedback = { ...defaults.feedback, ...(data.feedback || {}) };

        await pool.query(
            'INSERT INTO site_content (content_key, content_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_data = ?',
            ['home_content', JSON.stringify(data), JSON.stringify(data)]
        );
        console.log("Successfully seeded/updated home_content");
    } catch (e) {
        console.error(e);
    } finally {
        await pool.end();
    }
}
seed();
