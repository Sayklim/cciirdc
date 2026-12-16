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
    const { login, verifyMfa } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [mfaToken, setMfaToken] = useState<string | null>(null); // set when a code is needed
    const [code, setCode] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (mfaToken) {
            if (!code.trim()) { setError('Enter the code from your authenticator app.'); return; }
            setIsLoading(true);
            try {
                const result = await verifyMfa(mfaToken, code.trim());
                if (result.status === 'ok') navigate('/admin', { replace: true });
                else if (result.status === 'failed') setError(result.message);
            } finally { setIsLoading(false); }
            return;
        }
        if (!username || !password) {
            setError('All fields are required.');
            return;
        }
        setIsLoading(true);
        try {
            const result = await login(username, password);
            if (result.status === 'ok') navigate('/admin', { replace: true });
            else if (result.status === 'mfa') { setMfaToken(result.mfaToken); setPassword(''); }
            else setError(result.message);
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
                        {mfaToken ? (
                            <TextField
                                label="Authentication code"
                                hint="Open your authenticator app and enter the 6-digit code. Lost your phone? Enter one of your recovery codes."
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                autoFocus
                                required
                                value={code}
                                onChange={e => setCode(e.target.value)}
                            />
                        ) : (
                            <>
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
                            </>
                        )}

                        {error && <Alert tone="error">{error}</Alert>}
                        {mfaToken && (
                            <button type="button" onClick={() => { setMfaToken(null); setCode(''); setError(''); }} className="min-h-11 text-sm font-semibold text-emerald-800 underline">
                                Back to password
                            </button>
                        )}

                        <Button type="submit" size="lg" loading={isLoading} className="w-full">
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                            {isLoading ? 'Signing in…' : mfaToken ? 'Verify and sign in' : 'Sign in'}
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
