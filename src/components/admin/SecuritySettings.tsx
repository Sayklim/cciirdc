import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { securityService } from '../../services/securityService';
import { TextField } from '../ui/Field';
import Button from '../ui/Button';
import TwoFactorPanel from './TwoFactorPanel';

const MIN_LENGTH = 10;

/** Your own sign-in security: password, two-factor authentication, and ending sessions on other devices. */
const SecuritySettings = () => {
    const { user, logout } = useAuth();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (!user) return null;

    const changePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (newPassword !== confirmPassword) return setError('The two passwords do not match.');
        if (newPassword.length < MIN_LENGTH) return setError(`Use at least ${MIN_LENGTH} characters. A few ordinary words make a good password.`);
        setBusy(true);
        try {
            await userService.setPassword(user.id, newPassword); // other devices are signed out; this one stays signed in
            toast.success('Password changed. Other devices were signed out.');
            setNewPassword(''); setConfirmPassword('');
        } catch (err) { setError(err instanceof Error ? err.message : 'The password could not be changed.'); }
        finally { setBusy(false); }
    };

    const signOutEverywhere = async () => {
        if (!confirm('Sign out on all devices, including this one?')) return;
        try { await securityService.logoutAll(); } catch { /* the session may already be gone */ }
        logout();
    };

    return (
        <div className="mx-auto max-w-2xl space-y-8">
            <section aria-labelledby="pw-heading" className="space-y-5 rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
                <h2 id="pw-heading" className="text-xl font-bold text-slate-900">Change your password</h2>
                <form onSubmit={changePassword} className="space-y-5">
                    <TextField label="New password" type="password" autoComplete="new-password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} hint={`At least ${MIN_LENGTH} characters.`} />
                    <TextField label="Type it again" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} error={error || undefined} />
                    <Button type="submit" loading={busy}>Change password</Button>
                </form>
            </section>

            <section aria-labelledby="mfa-heading" className="space-y-5 rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
                <h2 id="mfa-heading" className="text-xl font-bold text-slate-900">Two-factor authentication</h2>
                <TwoFactorPanel />
            </section>

            <section aria-labelledby="sessions-heading" className="space-y-4 rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
                <h2 id="sessions-heading" className="text-xl font-bold text-slate-900">Devices</h2>
                <p className="text-sm text-slate-700">Signed in on a shared computer or lost a device? End every session of your account.</p>
                <Button variant="secondary" onClick={signOutEverywhere}>Sign out everywhere</Button>
            </section>
        </div>
    );
};

export default SecuritySettings;
