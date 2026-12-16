import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Star, MessageSquare, User, Mail, Calendar, Activity, Shield } from 'lucide-react';
import { feedbackService, type Feedback } from '../../services/feedbackService';
import toast from 'react-hot-toast';

const FeedbackManager = ({ readOnly = false }: { readOnly?: boolean }) => {
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const fetchFeedbacks = async () => {
        try {
            const data = await feedbackService.getAllFeedback();
            setFeedbacks(data);
        } catch (error) {
            console.error("Failed to fetch feedbacks", error);
            toast.error("Failed to load feedbacks");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (readOnly) return;
        if (!confirm("Are you sure you want to delete this feedback?")) return;

        setIsDeleting(id);
        try {
            await feedbackService.deleteFeedback(id);
            toast.success("Feedback deleted");
            setFeedbacks(feedbacks.filter(f => f.id !== id));
        } catch (error) {
            toast.error("Delete failed");
        } finally {
            setIsDeleting(null);
        }
    };

    const averageRating = feedbacks.length > 0
        ? (feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / feedbacks.length).toFixed(1)
        : 0;

    return (
        <div className="space-y-8 pb-20">
            {/* Header HUD */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#111111] p-10 rounded-[3rem] relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[80px]"></div>
                <div className="relative z-10">
                    <div className="flex items-center space-x-3 text-blue-500 mb-4">
                        <Shield className="h-4 w-4" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Content Editor</span>
                    </div>
                    <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Feedback <span className="text-blue-600">Archive</span></h1>
                </div>

                <div className="relative z-10 flex flex-wrap gap-4">
                    <div className="bg-white/5 border border-white/10 backdrop-blur-md px-6 py-4 rounded-2xl flex flex-col min-w-[120px]">
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Entries</span>
                        <span className="text-2xl font-black text-white">{feedbacks.length}</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 backdrop-blur-md px-6 py-4 rounded-2xl flex flex-col min-w-[120px]">
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Avg Rating</span>
                        <div className="flex items-center space-x-2">
                            <span className="text-2xl font-black text-blue-500">{averageRating}</span>
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="grid grid-cols-1 gap-6 relative">
                <div className="absolute inset-0 pattern-blueprint-mesh opacity-[0.03] pointer-events-none"></div>

                {isLoading ? (
                    <div className="flex items-center justify-center p-20">
                        <Activity className="h-8 w-8 text-blue-600 animate-spin" />
                    </div>
                ) : feedbacks.length === 0 ? (
                    <div className="bg-white rounded-[2.5rem] p-20 text-center border border-gray-100 italic font-bold text-gray-400">
                        No feedback transmissions detected in archive.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10">
                        <AnimatePresence>
                            {feedbacks.map((f) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    key={f.id}
                                    className="bg-white rounded-[2.5rem] border border-gray-100 p-8 hover:shadow-2xl hover:shadow-blue-600/5 transition-all group flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center border border-blue-100">
                                                    <User className="h-5 w-5 text-blue-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-black text-[#111111] uppercase tracking-tight text-sm">{f.name}</h3>
                                                    <div className="flex items-center space-x-2 text-[10px] font-bold text-gray-400">
                                                        <Mail className="h-3 w-3" />
                                                        <span>{f.email}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-1 bg-yellow-50 px-3 py-1.5 rounded-full border border-yellow-100">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={`h-3 w-3 ${i < f.rating ? 'text-yellow-500 fill-current' : 'text-gray-200'}`} />
                                                ))}
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-2xl p-6 mb-6 relative">
                                            <MessageSquare className="absolute top-4 right-4 h-4 w-4 text-blue-100" />
                                            <p className="text-xs font-bold text-gray-600 leading-relaxed italic">
                                                "{f.message}"
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <div className="flex items-center space-x-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <Calendar className="h-3 w-3" />
                                            <span>{f.created_at ? new Date(f.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Recently'}</span>
                                        </div>

                                        {!readOnly && (
                                            <button
                                                onClick={() => handleDelete(f.id)}
                                                disabled={isDeleting === f.id}
                                                className="h-9 w-9 bg-red-50 text-red-600 rounded-xl flex items-center justify-center hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackManager;
