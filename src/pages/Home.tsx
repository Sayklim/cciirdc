import type { HomeContent } from '../services/homeService';
import type { NewsItem } from '../data/newsData';
import { useState, useEffect } from 'react';
import { newsService } from '../services/newsService';
import { homeService } from '../services/homeService';
import HeroCarousel from '../components/home/HeroCarousel';
import StrategySection from '../components/home/StrategySection';
import IntelligenceFeed from '../components/home/IntelligenceFeed';
import RDWorksSection from '../components/home/RDWorksSection';
import EthiopiaTamritSection from '../components/home/EthiopiaTamritSection';
import PartnerAlliance from '../components/home/PartnerAlliance';
import FeedbackSection from '../components/home/FeedbackSection';

const Home = () => {
    const [allNews, setAllNews] = useState<NewsItem[] | null>(null);
    const [homeContent, setHomeContent] = useState<HomeContent | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [news, content] = await Promise.all([
                    newsService.getAllNews({ summary: true }),
                    homeService.getHomeContent()
                ]);
                setAllNews(news);
                setHomeContent(content);
            } catch (err) {
                console.error("Home: Data fetch exception", err);
                setError("Critical system sync error. Please try again.");
            }
        };
        fetchData();
    }, []);

    if (error) {
        return <div className="p-20 text-center font-bold text-red-500 uppercase tracking-widest">{error}</div>;
    }
    return (
        <div className="flex flex-col min-h-screen">
            <HeroCarousel content={homeContent} />
            <StrategySection content={homeContent?.strategy} />
            <IntelligenceFeed 
                newsItems={allNews || undefined} 
                title={homeContent?.labels?.updatesTitle}
                titleAm={homeContent?.labels?.updatesTitleAm}
            />
            <EthiopiaTamritSection content={homeContent?.ethiopiaTamrit} />
            <RDWorksSection content={homeContent} />
            <PartnerAlliance content={homeContent} />
            <FeedbackSection content={homeContent?.feedback} />
        </div>
    );
};

export default Home;
