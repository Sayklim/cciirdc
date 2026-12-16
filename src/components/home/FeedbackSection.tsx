import { pickLang } from '../../lib/utils';
import type { HomeContent } from '../../services/homeService';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Star, CheckCircle2, Send, MessageSquare } from 'lucide-react';
import { feedbackService } from '../../services/feedbackService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { FeedbackSkeleton } from '../common/Skeleton';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const FeedbackSection = ({ content }: { content: HomeContent['feedback'] | undefined }) => {
    const { i18n } = useTranslation();
    const isAmharic = i18n.language === 'am';

    const [rating, setRating]         = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [formData, setFormData]     = useState({ name: '', email: '', message: '' });
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [errors, setErrors]         = useState<{ [key: string]: string }>({});

    if (!content) return <FeedbackSkeleton />;

    const validate = () => {
        const e: { [key: string]: string } = {};
        if (!formData.name.trim())    e.name    = isAmharic ? 'ስም ያስፈልጋል'      : 'Name required';
        if (!formData.email.trim())   e.email   = isAmharic ? 'ኢሜል ያስፈልጋል'     : 'Email required';
        else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = isAmharic ? 'ኢሜል ትክክል አይደለም' : 'Invalid email';
        if (!formData.message.trim()) e.message = isAmharic ? 'መልዕክት ያስፈልጋል'   : 'Message required';
        return e;
    };

    const handleRatingOnlySubmit = async () => {
        if (rating === 0) return;
        try {
            await feedbackService.submitFeedback({ id: `FB-RT-${Date.now()}`, name: 'Anonymous', email: 'n/a', message: '', rating });
            setIsSubmitted(true);
            setRating(0);
            setTimeout(() => setIsSubmitted(false), 5000);
        } catch { setErrors({ submit: isAmharic ? 'መላክ አልተሳካም።' : 'Submission failed.' }); }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const ve = validate();
        if (Object.keys(ve).length > 0) { setErrors(ve); return; }
        try {
            await feedbackService.submitFeedback({ id: `FB-${Date.now()}`, ...formData, rating });
            setIsSubmitted(true);
            setFormData({ name: '', email: '', message: '' });
            setRating(0);
            setErrors({});
            setTimeout(() => setIsSubmitted(false), 5000);
        } catch { setErrors({ submit: isAmharic ? 'መላክ አልተሳካም።' : 'Failed to send.' }); }
    };

    return (
        <section className="py-32 relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #F0FDF9 0%, #ffffff 60%)' }}>
            <div className="absolute inset-0 dot-grid opacity-50 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full opacity-30 pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(6,95,70,0.1) 0%, transparent 70%)' }} />

            <div className="compact-container relative z-10">

                {/* Section header */}
                <div className="text-center mb-16">
                    <div className="badge-green mx-auto mb-6 w-fit">
                        <MessageSquare className="h-3.5 w-3.5 text-emerald-700" />
                        <span className={cn('font-mono uppercase tracking-widest text-xs', isAmharic && 'Amharic-font text-xs')}>
                            {isAmharic ? 'አስተያየት' : 'Feedback'}
                        </span>
                    </div>
                    <h2 className={cn(
                        'font-black text-slate-900 leading-tight mb-4',
                        isAmharic
                            ? 'Amharic-font text-4xl md:text-5xl'
                            : 'text-4xl md:text-5xl'
                    )}>
                        {pickLang(isAmharic, content.titleAm, content.title)}
                    </h2>
                    <p className={cn(
                        'text-slate-500 max-w-xl mx-auto text-lg',
                        isAmharic && 'Amharic-font text-xl'
                    )}>
                        {pickLang(isAmharic, content.rateUsAm, content.rateUs)}
                    </p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="grid grid-cols-1 lg:grid-cols-5 gap-0 rounded-[2rem] overflow-hidden shadow-[0_24px_80px_rgba(6,95,70,0.12)] border border-emerald-100"
                >
                    {/* ── Left Panel: Rating ── */}
                    <div className="lg:col-span-2 relative overflow-hidden p-10 flex flex-col justify-between lg:border-r border-white/10"
                        style={{ background: 'linear-gradient(150deg, #065F46 0%, #047857 60%, #059669 100%)' }}
                    >
                        {/* Decorations */}
                        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
                        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 bg-white blur-[60px]" />

                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 mb-8">
                                <Star className="h-3.5 w-3.5 text-amber-300" />
                                <span className={cn(
                                    'text-xs text-white/80',
                                    isAmharic ? 'Amharic-font text-xs' : 'font-mono uppercase tracking-widest'
                                )}>
                                    {isAmharic ? 'ደህንነቱ የተጠበቀ' : 'Secure Feedback'}
                                </span>
                            </div>

                            <h3 className={cn(
                                'text-white font-black leading-tight mb-3',
                                isAmharic
                                    ? 'Amharic-font text-3xl md:text-4xl'
                                    : 'text-3xl md:text-4xl'
                            )}>
                                {pickLang(isAmharic, content.titleAm, content.title)}
                            </h3>
                            <p className={cn(
                                'text-white/60 text-[14px]',
                                isAmharic && 'Amharic-font'
                            )}>
                                {isAmharic ? 'ለፕሮጀክቱ ደረጃ ይስጡ' : 'Rate your experience'}
                            </p>
                        </div>

                        {/* Stars */}
                        <div className="relative z-10 py-8">
                            <div className="flex gap-3 mb-6">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        key={star}
                                        type="button"
                                        aria-label={isAmharic ? `${star} ከ5` : `${star} of 5 stars`}
                                        aria-pressed={rating === star}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setRating(star)}
                                        className="transition-transform active:scale-90"
                                    >
                                        <Star className={cn(
                                            'h-9 w-9 transition-all duration-300',
                                            (hoverRating || rating) >= star
                                                ? 'fill-amber-400 text-amber-400 scale-110 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]'
                                                : 'text-white/25'
                                        )} />
                                    </button>
                                ))}
                            </div>
                            <AnimatePresence>
                                {rating > 0 && !isSubmitted && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        onClick={handleRatingOnlySubmit}
                                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-[12px] font-semibold hover:bg-white/25 transition-colors"
                                    >
                                        {isAmharic ? 'ደረጃውን ይላኩ' : 'Send Rating'}
                                        <Send className="h-3.5 w-3.5" />
                                    </motion.button>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="relative z-10 text-xs font-mono uppercase tracking-widest text-white/25">
                            CCIIRDC · {isAmharic ? 'የኢትዮጵያ ኢንዱስትሪ ሚኒስቴር' : 'Ministry of Industry · Ethiopia'}
                        </div>
                    </div>

                    {/* ── Right Panel: Form ── */}
                    <div className="lg:col-span-3 bg-white p-10 lg:p-12">
                        <AnimatePresence mode="wait">
                            {isSubmitted ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="h-full flex flex-col items-center justify-center text-center py-8"
                                >
                                    <div className="h-20 w-20 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-6">
                                        <CheckCircle2 className="h-10 w-10 text-emerald-700" />
                                    </div>
                                    <h3 className={cn(
                                        'font-black text-slate-900 text-2xl mb-3',
                                        isAmharic && 'Amharic-font'
                                    )}>
                                        {isAmharic ? 'ተልኳል!' : 'Thank You!'}
                                    </h3>
                                    <p className={cn(
                                        'text-slate-500 text-[15px] mb-8 max-w-xs',
                                        isAmharic && 'Amharic-font'
                                    )}>
                                        {isAmharic ? 'ለአስተያየትዎ እናመሰግናለን!' : 'Your feedback has been received and recorded.'}
                                    </p>
                                    <button
                                        onClick={() => setIsSubmitted(false)}
                                        className={cn(
                                            'text-[12px] font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-4',
                                            isAmharic && 'Amharic-font text-[14px]'
                                        )}
                                    >
                                        {isAmharic ? 'አዲስ አስተያየት ይላኩ' : 'Send another feedback'}
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    onSubmit={handleSubmit}
                                    className="space-y-6"
                                >
                                    <div className="mb-2">
                                        <h3 className={cn(
                                            'font-bold text-slate-900 text-xl mb-1',
                                            isAmharic && 'Amharic-font'
                                        )}>
                                            {isAmharic ? 'አስተያየትዎን ይፃፉ' : 'Share your thoughts'}
                                        </h3>
                                        <p className="text-slate-500 text-[13px]">
                                            {isAmharic ? 'ሁሉም መስኮች ያስፈልጋሉ' : 'All fields are required'}
                                        </p>
                                    </div>

                                    {Object.keys(errors).length > 0 && (
                                        <div className="p-4 rounded-xl bg-red-50 border border-red-100">
                                            {Object.values(errors).map((err, i) => (
                                                <p key={i} className={cn('text-[12px] font-semibold text-red-600', isAmharic && 'Amharic-font')}>{err}</p>
                                            ))}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        {/* Name */}
                                        <div className="space-y-2">
                                            <label className={cn(
                                                'text-xs font-semibold text-slate-500 uppercase tracking-widest',
                                                isAmharic && 'Amharic-font text-[12px]'
                                            )}>
                                                {pickLang(isAmharic, content.fullNameLabelAm, content.fullNameLabel)}
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                                placeholder={isAmharic ? 'ሙሉ ስም' : 'Full Name'}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-[14px] font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition-all"
                                            />
                                        </div>
                                        {/* Email */}
                                        <div className="space-y-2">
                                            <label className={cn(
                                                'text-xs font-semibold text-slate-500 uppercase tracking-widest',
                                                isAmharic && 'Amharic-font text-[12px]'
                                            )}>
                                                {pickLang(isAmharic, content.emailLabelAm, content.emailLabel)}
                                            </label>
                                            <input
                                                type="email"
                                                value={formData.email}
                                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                                placeholder={isAmharic ? 'ኢሜል አድራሻ' : 'Email address'}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-[14px] font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition-all"
                                            />
                                        </div>
                                    </div>

                                    {/* Message */}
                                    <div className="space-y-2">
                                        <label className={cn(
                                            'text-xs font-semibold text-slate-500 uppercase tracking-widest',
                                            isAmharic && 'Amharic-font text-[12px]'
                                        )}>
                                            {pickLang(isAmharic, content.messageLabelAm, content.messageLabel)}
                                        </label>
                                        <textarea
                                            rows={4}
                                            value={formData.message}
                                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                                            placeholder={isAmharic ? 'አስተያየትዎን ይፃፉ...' : 'Write your message here...'}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-[14px] font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition-all resize-none"
                                        />
                                    </div>

                                    <motion.button
                                        type="submit"
                                        whileHover={{ scale: 1.02, y: -1 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full btn-primary justify-center text-[14px] py-4"
                                    >
                                        <span className={cn(isAmharic && 'Amharic-font')}>
                                            {pickLang(isAmharic, content.submitButtonTextAm, content.submitButtonText)}
                                        </span>
                                        <Send className="h-4 w-4" />
                                    </motion.button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default FeedbackSection;
