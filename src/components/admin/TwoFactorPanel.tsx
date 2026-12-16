import { useState } from 'react';
import QRCode from 'qrcode';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { TextField } from '../ui/Field';
import { securityService } from '../../services/securityService';

/** Turn two-factor authentication on or off for the signed-in person. */
const TwoFactorPanel = () => {
    const { profile, refreshProfile, mfaEnrollmentRequired } = useAuth();
    const [setup, setSetup] = useState<{ secret: string; qr: string } | null>(null);
    const [code, setCode] = useState('');
    const [recovery, setRecovery] = useState<string[] | null>(null);
    const [saved, setSaved] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [password, setPassword] = useState('');
    const [disabling, setDisabling] = useState(false);

    if (!profile) return <p role="status" className="text-slate-600">Loading…</p>;
    if (!profile.mfa.available) {
        return <Alert tone="info">Two-factor authentication is not switched on for this server yet. Ask the person who looks after the hosting to set the <code>MFA_KEY</code> setting.</Alert>;
    }

    const start = async () => {
        setBusy(true); setError('');
        try {
            const s = await securityService.mfaSetup();
            setSetup({ secret: s.secret, qr: await QRCode.toDataURL(s.otpauthUri, { margin: 1, width: 192 }) });
        } catch (e) { setError(e instanceof Error ? e.message : 'Could not start the setup'); } finally { setBusy(false); }
    };
    const confirm = async () => {
        setBusy(true); setError('');
        try {
            const r = await securityService.mfaEnable(code.trim());
            setRecovery(r.recoveryCodes); setSetup(null); setCode('');
        } catch (e) { setError(e instanceof Error ? e.message : 'That code is not correct'); } finally { setBusy(false); }
    };
    const finish = async () => { setRecovery(null); setSaved(false); await refreshProfile(); toast.success('Two-factor authentication is on'); };
    const disable = async () => {
        setBusy(true); setError('');
        try {
            await securityService.mfaDisable(password, code.trim());
            setDisabling(false); setPassword(''); setCode(''); await refreshProfile(); toast.success('Two-factor authentication is off');
        } catch (e) { setError(e instanceof Error ? e.message : 'Could not turn it off'); } finally { setBusy(false); }
    };

    if (recovery) {
        return (
            <div className="space-y-4">
                <Alert tone="success">Two-factor authentication is on. Save these recovery codes now. Each works once if you lose your phone, and they will not be shown again.</Alert>
                <ul className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-4 font-mono text-sm">{recovery.map((c) => <li key={c}>{c}</li>)}</ul>
                <div className="flex flex-wrap gap-3">
                    <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(recovery.join('\n')).then(() => toast.success('Copied'))}>Copy codes</Button>
                    <Button variant="secondary" onClick={() => window.print()}>Print</Button>
                </div>
                <label className="flex items-center gap-3 text-sm font-semibold text-slate-800"><input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="h-5 w-5" /> I have saved my recovery codes</label>
                <Button disabled={!saved} onClick={finish}>Done</Button>
            </div>
        );
    }

    if (profile.mfa.enabled) {
        return (
            <div className="space-y-4">
                <Alert tone="success">Two-factor authentication is on for your account.</Alert>
                {profile.mfa.required ? <p className="text-sm text-slate-700">It is required for administrators and cannot be turned off.</p> : !disabling ? (
                    <Button variant="secondary" onClick={() => setDisabling(true)}>Turn off…</Button>
                ) : (
                    <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                        <TextField label="Your password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                        <TextField label="Code from your app (or a recovery code)" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
                        {error && <Alert tone="error">{error}</Alert>}
                        <div className="flex gap-3"><Button variant="danger" loading={busy} onClick={disable}>Turn off</Button><Button variant="secondary" onClick={() => { setDisabling(false); setError(''); }}>Cancel</Button></div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {mfaEnrollmentRequired && <Alert tone="error">Administrators must turn on two-factor authentication before they can continue.</Alert>}
            {!setup ? (
                <>
                    <p className="text-sm text-slate-700">Adds a 6-digit code from an app on your phone (such as Google Authenticator, Microsoft Authenticator or FreeOTP) to every sign-in.</p>
                    {error && <Alert tone="error">{error}</Alert>}
                    <Button loading={busy} onClick={start}>Set up two-factor authentication</Button>
                </>
            ) : (
                <div className="space-y-4">
                    <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">
                        <li>Open your authenticator app and add an account by scanning this picture.</li>
                        <li>Enter the 6-digit code the app shows.</li>
                    </ol>
                    <img src={setup.qr} alt="QR code for your authenticator app" width={192} height={192} className="rounded-xl border border-slate-200" />
                    <p className="text-sm text-slate-700">Cannot scan? Type this key into the app: <code className="break-all font-mono">{setup.secret}</code></p>
                    <TextField label="6-digit code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
                    {error && <Alert tone="error">{error}</Alert>}
                    <div className="flex gap-3"><Button loading={busy} onClick={confirm}>Turn on</Button><Button variant="secondary" onClick={() => { setSetup(null); setError(''); }}>Cancel</Button></div>
                </div>
            )}
        </div>
    );
};
export default TwoFactorPanel;
