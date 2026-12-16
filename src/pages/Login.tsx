import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ShieldCheck, FlaskConical } from 'lucide-react';
import { TextField } from '../components/ui/Field';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { usePageMeta } from '../lib/usePageMeta';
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
                setError('Sign-in failed. Check your username and password.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    usePageMeta('Staff sign-in | CCIIRDC');

    return (
        <main id="main-content" className="fixed inset-0 bg-white flex items-center justify-center p-6 overflow-hidden">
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
                            <span className="text-amber-700">ምርምርና ልማት ማዕከል</span>
                        </h1>
                        <div className="badge-green mx-auto mb-2 py-1">
                            <ShieldCheck className="h-3 w-3 text-emerald-600" />
                            <span className="font-mono text-xs uppercase tracking-widest font-bold">Staff sign-in</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <TextField
                            label="Username"
                            type="text"
                            autoComplete="username"
                            required
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                        />
                        <TextField
                            label="Password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />

                        {error && <Alert tone="error">{error}</Alert>}

                        <Button type="submit" size="lg" loading={isLoading} className="w-full">
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                            {isLoading ? 'Signing in…' : 'Sign in'}
                        </Button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-100 text-center">
                        <div className="flex items-center justify-center gap-3 text-slate-600 text-xs font-semibold">
                            <FlaskConical className="h-3 w-3" aria-hidden="true" />
                            CCIIRDC
                        </div>
                    </div>
                </div>
            </motion.div>
        </main>
    );
};

export default LoginPage;
