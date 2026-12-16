import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Users, Loader2, ShieldCheck, Sparkles, FlaskConical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';


const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username || !password) {
            setError('All fields are required.');
            return;
        }
        setError('');
        setIsLoading(true);
        try {
            const user = await login(username, password);
            if (user) {
                navigate('/admin', { replace: true });
            } else {
                setError('Access Denied — Invalid credentials.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-white flex items-center justify-center p-6 overflow-hidden">
            {/* Background Atmosphere */}
            <div className="absolute inset-0 dot-grid opacity-40 z-0 pointer-events-none" />
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/5 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-amber-500/5 blur-[120px] rounded-full -translate-x-1/3 translate-y-1/3 pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full max-w-[480px] z-10"
            >
                <div className="sci-card p-10 md:p-14 bg-white border-emerald-100 shadow-[0_40px_100px_rgba(6,95,70,0.12)]">
                    {/* Header */}
                    <div className="text-center mb-10">
                        <div className="relative inline-block mb-8">
                            <div className="h-24 w-24 bg-white rounded-3xl flex items-center justify-center p-4 shadow-xl border border-emerald-50 relative z-10">
                                <img src="/logo.png" alt="CCIIRDC" className="w-full h-full object-contain" />
                            </div>
                            <div className="absolute -inset-2 bg-emerald-500/10 blur-xl rounded-full" />
                        </div>
                        
                        <h1 className="text-lg font-black text-slate-900 tracking-tight uppercase mb-2 flex flex-col items-center leading-tight">
                            <span className="text-emerald-800">የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ</span>
                            <span className="text-amber-600">ምርምርና ልማት ማዕከል</span>
                        </h1>
                        <div className="badge-green mx-auto mb-2 py-1">
                            <ShieldCheck className="h-3 w-3 text-emerald-600" />
                            <span className="font-mono text-[9px] uppercase tracking-widest font-bold">Secure Admin Access</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="font-mono text-[9px] font-black text-slate-400 ml-4 uppercase tracking-widest">IDENTIFIER</label>
                            <div className="relative group">
                                <Users className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-emerald-600 transition-colors" />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-14 pr-8 text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-emerald-50 focus:border-emerald-600 focus:bg-white transition-all uppercase tracking-widest outline-none"
                                    placeholder="ACCESSCODE"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="font-mono text-[9px] font-black text-slate-400 ml-4 uppercase tracking-widest">SECURITY_KEY</label>
                            <div className="relative group">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-emerald-600 transition-colors" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-14 pr-8 text-sm font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-emerald-50 focus:border-emerald-600 focus:bg-white transition-all tracking-[0.5em] outline-none"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {error && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-xl bg-red-50 border border-red-100">
                                <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest text-center">{error}</p>
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-primary justify-center py-4 text-[11px] shadow-emerald-900/10"
                        >
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                                <>
                                    <span>Initiate Protocol</span>
                                    <Sparkles className="h-4 w-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-100 text-center">
                        <div className="flex items-center justify-center gap-3 text-slate-300 font-mono text-[8px] font-bold uppercase tracking-widest">
                            <FlaskConical className="h-3 w-3" />
                            CCIIRDC_OS V4.0 / SECURE_LAYER_ALPHA
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
