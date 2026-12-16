import { useState } from 'react';

import { Lock, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';

const SecuritySettings = () => {
    const { user } = useAuth();

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!user) return;

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        if (newPassword.length < 10) {
            toast.error("Password must be at least 10 characters");
            return;
        }

        setIsLoading(true);
        try {
            await userService.setPassword(user.id, newPassword);
            toast.success("Security key updated successfully");

            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update security key");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden p-10 md:p-14">
                <div className="flex items-center gap-5 mb-10">
                    <div className="h-14 w-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 border border-blue-100 shadow-sm">
                        <Lock className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-[#111111] uppercase tracking-tighter">Security Credentials</h2>
                        <p className="text-[10px] font-bold text-gray-400 tracking-[0.2em] uppercase mt-1">Update your terminal access key</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-6">
                        {/* Note: Current password verification would usually happen here, 
                            but based on the current simplified auth, we update directly. */}
                        
                        <div className="space-y-3">
                            <label className="block text-[9px] font-black text-gray-400 tracking-[0.4em] uppercase ml-1">
                                New Security Key
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={e => setNewPassword(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-14 pr-6 text-[#111111] text-[13px] font-technical tracking-widest focus:outline-none focus:border-blue-600 transition-all placeholder:text-gray-300"
                                    placeholder="••••••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="block text-[9px] font-black text-gray-400 tracking-[0.4em] uppercase ml-1">
                                Confirm New Key
                            </label>
                            <div className="relative">
                                <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-14 pr-6 text-[#111111] text-[13px] font-technical tracking-widest focus:outline-none focus:border-blue-600 transition-all placeholder:text-gray-300"
                                    placeholder="••••••••••••"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-start gap-4 p-5 bg-orange-50 rounded-2xl border border-orange-100">
                        <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                        <p className="text-[10px] font-bold text-orange-800 leading-relaxed uppercase tracking-wide">
                            Security Note: Changing your password will update your access credentials for all future terminal sessions. 
                            Ensure you store your new key securely.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#111111] hover:bg-blue-600 text-white py-5 rounded-2xl font-black text-[10px] tracking-[0.4em] uppercase shadow-xl transition-all flex items-center justify-center gap-3 disabled:opacity-50 btn-haptic"
                    >
                        {isLoading ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Syncing Credentials...</>
                        ) : (
                            'Update Credentials'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SecuritySettings;
